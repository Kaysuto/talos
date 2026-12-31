import casque from "./talos.svg";

export function SignatureTalos({ accueil = false }: { accueil?: boolean }) {
  return (
    <span data-talos="signature" data-accueil={accueil}>
      <img src={casque} width={accueil ? 46 : 26} height={accueil ? 46 : 26} alt="" />
      {/* oxlint-disable-next-line t3code/no-untranslated-copy -- nom du projet */}
      Talos
    </span>
  );
}
