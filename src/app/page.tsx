import Bouquet from "./components/bouquet";

export default function Home() {
  return (
    <main className="h-dvh w-full">
      <div className="grid h-full grid-rows-2 lg:grid-cols-2 lg:grid-rows-1">
        <section
          box-="square"
          shear-="top"
          className="flex h-full min-h-0 flex-col"
        >
          <span className="relative top-[3px] ml-[0.5ch] self-start bg-insomnia px-[1ch] text-[1.8ch] font-bold text-red">
            # Carta
          </span>
        </section>

        <aside
          box-="square"
          shear-="top"
          className="flex h-full min-h-0 flex-col"
        >
          <span className="relative top-[3px] ml-[0.5ch] self-start bg-insomnia px-[1ch] text-[1.8ch] font-bold text-red">
            # Ramo
          </span>
          <div className="min-h-0 flex-1">
            <Bouquet />
          </div>
        </aside>
      </div>
    </main>
  );
}
