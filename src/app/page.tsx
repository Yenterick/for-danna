import Bouquet from "./components/bouquet";
import Letter from "./components/letter";

export default function Home() {
  return (
    <main className="min-h-dvh w-full lg:h-dvh">
      <div className="grid lg:h-full lg:grid-cols-2">
        <section
          box-="square"
          shear-="top"
          className="flex min-h-[60dvh] flex-col lg:h-full lg:min-h-0"
        >
          <span className="box-title"># Carta</span>
          <div className="flex-1 lg:min-h-0">
            <Letter />
          </div>
        </section>

        <aside
          box-="square"
          shear-="top"
          className="flex aspect-[4/5] max-h-[85dvh] min-h-0 flex-col lg:aspect-auto lg:h-full lg:max-h-none"
        >
          <span className="box-title"># Ramo</span>
          <div className="min-h-0 flex-1">
            <Bouquet />
          </div>
        </aside>
      </div>
    </main>
  );
}
