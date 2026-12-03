export default function Home() {
  return (
    <main className="h-dvh w-full">
      <div className="grid h-full grid-rows-2 lg:grid-cols-2 lg:grid-rows-1">
        <section box-="square" shear-="top" className="h-full min-h-0 flex-col">
          <span className="relative top-[3px] bg-insomnia px-[1ch] text-[1.8ch] font-bold text-red">
            # Carta
          </span>
        </section>

        <aside box-="square" shear-="top" className="h-full min-h-0 flex-col">
          <span className="relative top-[3px] bg-insomnia px-[1ch] text-[1.8ch] font-bold text-red">
            # Ramo
          </span>
        </aside>
      </div>
    </main>
  );
}
