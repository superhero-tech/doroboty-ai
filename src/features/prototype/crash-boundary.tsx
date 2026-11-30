import { Component, useEffect, useRef, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { STORAGE_KEY } from "./storage";
import { downloadText } from "./settings";

function storedScenario() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Last-resort recovery screen for unexpected render errors. It sits outside the
 * prototype store so it still works when the store or shell fails. It never
 * sends or logs scenario data; the stored value is offered for download as-is.
 */
export class CrashBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  private recover = () => this.setState({ failed: false });
  componentDidMount() {
    window.addEventListener("hashchange", this.recover);
  }
  componentWillUnmount() {
    window.removeEventListener("hashchange", this.recover);
  }
  render() {
    return this.state.failed ? <CrashScreen /> : this.props.children;
  }
}

function CrashScreen() {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // Wait a frame so stale route-focus work from the failed screen cannot win.
    const frame = requestAnimationFrame(() => heading.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);
  const raw = storedScenario();
  return (
    <main className="prototype-section crash-screen">
      <div className="pp-empty-state" role="alert">
        <span className="pp-empty-mark">
          <TriangleAlert className="pp-icon" aria-hidden="true" />
        </span>
        <h1 ref={heading} tabIndex={-1}>
          Coś poszło nie tak
        </h1>
        <p>
          Ten ekran nie mógł się wyświetlić. Dane zapisane w tej przeglądarce nie zostały usunięte.
          Pobierz ich kopię, odśwież stronę albo przejdź do ustawień danych, aby zaimportować lub
          zresetować scenariusz. Jeśli problem wraca, napisz na kanale kursu.
        </p>
        <div className="crash-actions">
          {raw ? (
            <Button onClick={() => downloadText("doroboty-scenariusz-kopia.json", raw)}>
              Pobierz kopię danych
            </Button>
          ) : null}
          <Button variant="outline" onClick={() => window.location.reload()}>
            Odśwież stronę
          </Button>
          <a className={buttonVariants({ variant: "outline" })} href="#/app/settings">
            Przejdź do ustawień danych
          </a>
        </div>
      </div>
    </main>
  );
}
