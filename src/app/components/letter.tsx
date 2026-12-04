"use client";

import { useEffect, useRef, useState } from "react";

const PARAGRAPHS = [
  "Amor de mi vida,",
  "Una vez más, se me hace imposible encontrar las palabras para decirte todo lo que significas para mí, ni siquiera para agradecerte absolutamente todo lo que has hecho por mí en tan poco tiempo, pero lo intentaré jeje.",
  "Siempre lo tuve claro: eras alguien especial para mí, más que los demás, porque, a pesar del tipo de persona que soy, me dolía verte herida, me alegraba verte con la cabeza en alto y siempre anhelaba con todas mis fuerzas verte triunfar. Y, a pesar de que muchas veces te recalqué que nunca terminaba de apegarme a nadie, contigo era distinto: realmente me aterraba perderte, aunque dentro de mi soberbia me negara completamente a aceptarlo. Inconscientemente, siempre terminaba rebuscándome un pretexto para hablar contigo cada que yo hacía algo mal.",
  "No entendía qué me pasaba, por qué me perdía tanto en tus ojos, por qué cada que te reías me sentía tan débil, por qué te veía y de repente todo tenía color de vuelta. Me desesperaba porque no entendía por qué volvía a sentir esas ganas de levantarme y seguir luchando cada vez que pensaba en ti, y, a diferencia de todo lo demás que hacía parte de mi vida, no existía documentación que me explicase quién eras y por qué provocabas todo eso en mí.",
  "Después de poco tiempo lo entendí: estar a tu lado me traía más felicidad que cualquier otra cosa en la vida, y ahora solo quería estar contigo todo el tiempo, porque cada vez que estaba junto a ti olvidaba todo el dolor, toda la ansiedad, toda la tristeza que por algún otro motivo llegase a poder sentir. Porque eres brillante, lo más brillante y hermoso que he conocido en esta vida; con solo verte, sentir tu respiración o agarrar tu mano, siento que tengo fuerzas para enfrentar esta vida, que vale la pena completamente desde que sé que puedo enfrentarla contigo.",
  "Por eso hoy lo tengo tan claro: no lo he dudado un solo segundo, quiero estar contigo, pase lo que pase. Quiero, tan siquiera, poder cuidarte como tú lo haces conmigo, quiero poder ver esa sonrisa tan hermosa cada día de mi vida y quitar de en medio todo lo que la borre de tu rostro, quiero poder tocar esa piel tan suave y frágil que me hace darme cuenta de que no quiero abrazar nada más en esta vida, quiero que sigas explicándome qué son los cortes y cómo funcionan los amortiguadores, quiero que sigas burlándote de cómo canto o de cada cosa que digo en inglés. Quiero estar contigo, lo quiero en serio, lo anhelo como cuando de niño anhelaba un dulce o un juguete, con esa ilusión de saber que era todo lo que necesitaba para ser feliz. Ya no existe una vida que quiera vivir sin ti; por eso te pido que me permitas poner todo mi esfuerzo en buscar tu felicidad, en cumplir tus sueños, incluso si yo no llegase a estar ahí para vivirlos contigo, porque, al final, encontré algo que sí me asusta, y mucho: perderte. Lo quiero todo contigo, porque te amo, te amo mucho, te amo con muchísima locura.",
  "Por siempre tuyo,",
  "Juan David Martínez (hubiera sido muy anticlimático poner Yenterick, ¿no? JAJAJA)",
];

const starts = PARAGRAPHS.reduce<number[]>(
  (acc, p, i) => [...acc, i === 0 ? 0 : acc[i - 1] + PARAGRAPHS[i - 1].length],
  [],
);
const total =
  starts[starts.length - 1] + PARAGRAPHS[PARAGRAPHS.length - 1].length;
const fullText = PARAGRAPHS.join("");
const paragraphEnds = new Set(starts.slice(1));

function delayAfter(pos: number): number {
  if (pos === 0) return 900;
  if (paragraphEnds.has(pos)) return 450;
  const ch = fullText[pos - 1];
  if (".!?…".includes(ch)) return 280;
  if (",;:".includes(ch)) return 140;
  return 24 + Math.random() * 26;
}

function isCursorVisible(root: HTMLElement | null): boolean {
  const cursor = root?.querySelector("[data-cursor]");
  if (!root || !cursor) return true;
  const c = cursor.getBoundingClientRect();
  const box = root.getBoundingClientRect();
  const top = Math.max(box.top, 0);
  const bottom = Math.min(box.bottom, window.innerHeight);
  return c.top >= top - 2 && c.bottom <= bottom + 2;
}

export default function Letter() {
  const [shown, setShown] = useState(0);
  const done = shown >= total;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const followRef = useRef(true);

  useEffect(() => {
    if (done) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const id = window.setTimeout(
      () => setShown((s) => (reduce ? total : s + 1)),
      reduce ? 0 : delayAfter(shown),
    );
    return () => window.clearTimeout(id);
  }, [shown, done]);

  useEffect(() => {
    const onScroll = () => {
      followRef.current = isCursorVisible(scrollRef.current);
    };
    window.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () =>
      window.removeEventListener("scroll", onScroll, { capture: true });
  }, []);

  useEffect(() => {
    if (!followRef.current) return;
    scrollRef.current
      ?.querySelector("[data-cursor]")
      ?.scrollIntoView({ block: "nearest" });
  }, [shown]);

  const activeIndex = starts.findLastIndex((s) => s < shown);

  return (
    <div
      ref={scrollRef}
      className="letter-scroll px-[1ch] pt-[1lh] pb-[2lh] font-bold lg:h-full lg:overflow-y-auto"
    >
      <p className="sr-only">{PARAGRAPHS.join("\n")}</p>

      <div aria-hidden>
        <p className="mb-[1lh] text-[0.9em]">
          <span className="text-pink">danna</span>
          <span className="text-overlay">@</span>
          <span className="text-mauve">mi-vida</span>
          <span className="text-lavender">:~</span>
          <span className="text-overlay">$ </span>
          <span className="text-flamingo">cat carta.txt</span>
          {shown === 0 && <Cursor typing={false} />}
        </p>

        {PARAGRAPHS.map((p, i) =>
          starts[i] < shown ? (
            <p
              key={i}
              className="mb-[1lh] leading-relaxed whitespace-pre-wrap text-text"
            >
              {p.slice(0, shown - starts[i])}
              {i === activeIndex && <Cursor typing={!done} />}
            </p>
          ) : null,
        )}
      </div>
    </div>
  );
}

function Cursor({ typing }: { typing: boolean }) {
  return (
    <span
      data-cursor
      className={typing ? undefined : "tui-cursor-blink"}
      style={{
        display: "inline-block",
        width: "1ch",
        height: "1.15em",
        marginLeft: 1,
        verticalAlign: "text-bottom",
        background: "#f5c2e7",
        boxShadow: "none",
      }}
    />
  );
}
