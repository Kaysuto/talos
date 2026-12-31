import type { ScopedThreadRef } from "@t3tools/contracts/environment";
import type { EnvironmentId, RunId, ThreadId } from "@t3tools/contracts/baseSchemas";
import { scopeThreadRef, scopedThreadKey } from "@t3tools/client-runtime/environment";
import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";
import { isShownUnderParent } from "@t3tools/client-runtime/state/threads";
import { filterVisibleThreadListThreads } from "@t3tools/client-runtime/state/thread-list";
import { effectiveSnoozed } from "@t3tools/client-runtime/state/thread-settled";
import {
  hasUnseenCompletion,
  resolveThreadListStatus,
  resolveThreadRequest,
} from "@t3tools/client-runtime/state/thread-status";
import { useGT } from "gt-react";
import { ChevronDownIcon } from "lucide-react";
import { useAtomValue } from "@effect/atom-react";
import * as Effect from "effect/Effect";
import * as Equal from "effect/Equal";
import * as Semaphore from "effect/Semaphore";
import * as AsyncResult from "effect/reactivity/AsyncResult";
import * as Atom from "effect/reactivity/Atom";
import { resolveThreadLastVisitedAt } from "../components/Sidebar.logic";
import { resolveSidebarThreadStatus, TopStatusIcon } from "../components/sidebar/SidebarThreadRow";
import { lireMessagesTalos } from "../state/orchestration";
import { useUiStateStore } from "../uiStateStore";

type Fil = EnvironmentThreadShell;
export type VueTalos = "projets" | "demandes" | "lecture";

// Une question citée, un exemple de code ou un titre ne sollicitent pas le lecteur.
export function attendReponse(texte: string): boolean {
  const lignes = texte
    .replace(/^[ \t]*(```|~~~)[^\n]*\n[\s\S]*?(?:^[ \t]*\1[^\n]*|$(?![\s\S]))/gm, "")
    .replace(/^[ \t]*(?:>|#{1,6}\s).*$/gm, "")
    .replace(/`[^`\n]*`|\]\([^)\n]*\)/g, "")
    .replace(/[*_~]/g, "")
    .split("\n")
    .map((ligne) => ligne.trim())
    .filter(Boolean);
  // Une liste de choix peut suivre la question.
  const fin = lignes.findLast(
    (ligne) => !/^(?:[-+]|\d+[.)])\s/.test(ligne) || /[?？]$/.test(ligne),
  );
  if (!fin) return false;
  return (
    /[?？]$/.test(fin) ||
    /(?:^|[.!]\s+)(?:dis[- ]moi|confirme[- ]moi|merci de (?:choisir|confirmer|préciser)|j['’]ai besoin de (?:ton|ta|tes)|(?:please )?(?:let me know (?:if|which|whether)|confirm (?:which|whether)|tell me (?:which|whether)))\s/i.test(
      fin,
    )
  );
}

type Tour = { environmentId: EnvironmentId; threadId: ThreadId; runId: RunId };

// Une seule lecture en cours. L’atome conserve le verdict, jamais la conversation.
const lectures = Semaphore.makeUnsafe(1);
const questionDuTour = Atom.family(({ environmentId, threadId, runId }: Tour) =>
  Atom.make((get) =>
    lireMessagesTalos
      .run(get.registry, {
        environmentId,
        input: {
          threadId,
          fields: ["messages"],
          acceptPrunedOffWindowMessages: true,
          omitCheckpointFiles: true,
        },
      })
      .pipe(
        Effect.timeout("10 seconds"),
        lectures.withPermit,
        Effect.map(({ messages }) => {
          const message = messages.findLast(
            (m) => m.role === "assistant" && m.runId === runId && !m.streaming && m.text.trim(),
          );
          return message !== undefined && attendReponse(message.text);
        }),
      ),
  ).pipe(Atom.setIdleTTL(0)),
);

const questionsDesFils = Atom.family((tours: readonly Tour[]) =>
  Atom.make((get) => {
    const questions = new Set<string>();
    for (const tour of tours) {
      const resultat = get(questionDuTour(tour));
      if (AsyncResult.isSuccess(resultat) && resultat.value) questions.add(scopedThreadKey(tour));
    }
    return questions;
  }).pipe(Atom.withEquality(Equal.equals)),
);

export function useFilsTalos(
  fils: readonly Fil[],
  delegues: ReadonlySet<string>,
  projets: ReadonlySet<string> | null,
  connectes: readonly EnvironmentId[],
  horloge: number,
) {
  const visites = useUiStateStore((s) => s.threadLastVisitedAtById);
  const demandes: Fil[] = [];
  const aRelire: Fil[] = [];
  const termines: Fil[] = [];
  const tours: Tour[] = [];
  const enfants = new Map<string, Fil[]>();
  for (const fil of fils) {
    if (fil.archivedAt != null || fil.deletedAt != null) continue;
    const ref = scopeThreadRef(fil.environmentId, fil.id);
    if (isShownUnderParent(ref, fil.lineage, delegues)) {
      const parent =
        delegues.has(scopedThreadKey(ref)) && fil.delegatedFrom
          ? fil.delegatedFrom
          : fil.lineage.parentThreadId &&
            scopeThreadRef(fil.environmentId, fil.lineage.parentThreadId);
      if (parent) {
        const cle = scopedThreadKey(parent);
        const groupe = enfants.get(cle);
        if (groupe) groupe.push(fil);
        else enfants.set(cle, [fil]);
      }
    }
  }
  const now = new Date(horloge).toISOString();
  for (const fil of filterVisibleThreadListThreads(fils, {
    delegatedUnderParent: delegues,
    scopedProjectKeys: projets,
  })) {
    if (
      fil.deletedAt != null ||
      fil.settledOverride === "settled" ||
      effectiveSnoozed(fil, { now })
    )
      continue;
    if (resolveThreadRequest(fil)) {
      demandes.push(fil);
      continue;
    }
    if (
      fil.latestRun?.status !== "completed" ||
      !fil.latestRun.completedAt ||
      fil.source?.latestRunQuiet ||
      resolveThreadListStatus(fil) !== "ready"
    )
      continue;
    termines.push(fil);
    if (connectes.includes(fil.environmentId))
      tours.push({
        environmentId: fil.environmentId,
        threadId: fil.id,
        runId: fil.latestRun.runId,
      });
  }
  const questions = useAtomValue(questionsDesFils(tours));
  for (const fil of termines) {
    const cle = scopedThreadKey(scopeThreadRef(fil.environmentId, fil.id));
    if (questions.has(cle)) {
      demandes.push(fil);
      continue;
    }
    const lastVisitedAt = resolveThreadLastVisitedAt(fil.lastVisitedAt, visites[cle]);
    if (hasUnseenCompletion({ ...fil, lastVisitedAt })) aRelire.push(fil);
  }
  return { demandes, aRelire, questions, enfants };
}

export function VuesTalos({
  vue,
  demandes,
  lecture,
  choisir,
}: {
  vue: VueTalos;
  demandes: number;
  lecture: number;
  choisir: (vue: VueTalos) => void;
}) {
  const gt = useGT();
  return (
    <div data-talos="vues" role="group" aria-label={gt`Conversation view`}>
      <button type="button" aria-pressed={vue === "projets"} onClick={() => choisir("projets")}>
        {gt`Projects`}
      </button>
      <button type="button" aria-pressed={vue === "demandes"} onClick={() => choisir("demandes")}>
        {gt`Your turn`}
        {demandes > 0 && <span>{demandes > 99 ? "99+" : demandes}</span>}
      </button>
      <button type="button" aria-pressed={vue === "lecture"} onClick={() => choisir("lecture")}>
        {gt`To review`}
        {lecture > 0 && <span>{lecture > 99 ? "99+" : lecture}</span>}
      </button>
    </div>
  );
}

type Arbre = {
  parent: string;
  enfants: ReadonlyMap<string, readonly Fil[]>;
  courant: string | null;
  ouvrir: (ref: ScopedThreadRef) => void;
};

export function FilsLies({ parent, enfants, courant, ouvrir }: Arbre) {
  const gt = useGT();
  const fils = enfants.get(parent);
  if (!fils?.length) return null;
  return (
    <li data-talos="enfants">
      <details open>
        <summary aria-label={gt`Show or hide child threads`}>
          <ChevronDownIcon size={13} aria-hidden />
        </summary>
        <ul>
          {fils.map((fil) => {
            const ref = scopeThreadRef(fil.environmentId, fil.id);
            const cle = scopedThreadKey(ref);
            const { topStatus } = resolveSidebarThreadStatus(fil, undefined, null, gt);
            return (
              <li key={cle}>
                <button
                  type="button"
                  aria-label={gt`Open thread ${{ title: fil.title }}`}
                  aria-description={topStatus?.label}
                  aria-current={courant === cle ? "page" : undefined}
                  onClick={() => ouvrir(ref)}
                >
                  <span className="truncate">{fil.title}</span>
                  {topStatus && (
                    <span className={topStatus.className} aria-hidden>
                      <TopStatusIcon icon={topStatus.icon} />
                    </span>
                  )}
                </button>
                {enfants.has(cle) && (
                  <ul>
                    <FilsLies parent={cle} enfants={enfants} courant={courant} ouvrir={ouvrir} />
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </details>
    </li>
  );
}
