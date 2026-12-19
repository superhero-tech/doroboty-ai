const subject = encodeURIComponent("doRoboty AI – zgłoszenie problemu");
const body = encodeURIComponent(
  "Gdzie wystąpił problem?\r\n\r\nCo się stało?\r\n\r\nJakiego efektu oczekujesz?\r\n\r\nPomiń dane osobowe i poufne informacje.",
);

export function SupportLink() {
  return (
    <a
      className="underline underline-offset-4"
      href={`mailto:pomoc@doroboty.ai?subject=${subject}&body=${body}`}
    >
      Zgłoś problem e-mailem
    </a>
  );
}
