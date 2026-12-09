import { H2, P, Strong, Figure, Cite } from "../Prose";
import { LiveFrame } from "../LiveFrame";
import { CostCalculator } from "./CostCalculator";

const XW = "https://x-wrapped-nu.vercel.app";
const CLICKY = "https://github.com/farzaa/clicky";
const X_PRICING = "https://docs.x.com/x-api/getting-started/pricing";

export default function WhyNothingFeelsFun() {
  return (
    <>
      <P className="mt-[24px]">
        I tried to remember the last time something on the internet made me grin that didn&apos;t come from a big
        company. It took me much longer than I expected.
      </P>
      <P>
        Most of what I open now is a feed that asks nothing of me, a year in review from a platform that already
        holds all my data, or a product page telling me to sign up. I had stopped being surprised by the internet,
        and I never noticed when it happened.
      </P>
      <P>
        I think part of the reason is that trying something small and silly has become expensive. When I show
        someone a weekend project, they usually have to make an account, grant access to something, or sit through
        setup before they know if it&apos;s any good.
      </P>
      <P>
        I understand why they hesitate, because I&apos;d hesitate too. I built the project in this post, and I still
        wouldn&apos;t upload my own Instagram export to it.
      </P>
      <P>
        Building has the same problem. The free tools that made experiments easy now come with pricing pages and
        approval queues, so the first step of an idea has become heavier than the idea itself.
      </P>
      <P>
        The example I keep coming back to is Clicky. Farza, who previously ran buildspace, made a small Mac app with
        an AI companion that sits next to your cursor, sees your screen, talks to you and points at things.
        According to the README on GitHub, a demo tweet of it &ldquo;kinda blew up.&rdquo;
        <Cite href={CLICKY}>github.com</Cite>
      </P>
      <P>
        He released the code under the MIT licence for anyone to play with, and the repo now has around 7.8k stars.
        Nobody had asked for a cursor companion, but it was fun to watch, so people paid attention. That attention
        turned into real use, and then into a company. HeyClicky is now part of Y Combinator&apos;s Spring 2026
        batch.
        <Cite href={CLICKY}>github.com</Cite>
      </P>
      <P>
        What I take from this is that a playful project is a cheap, honest way to find out what people want. Nobody
        has to be persuaded to try it, there&apos;s no pitch deck between the idea and the first user, and the work
        is allowed to be a little silly while you figure out what it&apos;s for.
      </P>

      <H2>What I built instead</H2>
      <P>
        My first attempt was an X Wrapped where each memory is a neuron. After you connect your account, you fly
        through your year in the first person, from one neuron to the next. Each cell holds one piece of your year,
        like how many posts you wrote, the hour you post most, your longest streak, your most liked post or the
        person you reply to most.
      </P>
      <P>
        The first version looked good but felt wrong. The camera jumped between neurons and things kept appearing
        and disappearing, so most of my effort went into sending the camera straight through each cell at a steady
        speed, instead of around it.
      </P>
      <Figure
        caption={
          <>
            <Strong>Live snippet 1.</Strong> The neuron ride, running inside the article on sample data. Tap Next to
            fly to the following memory. Sound is off until you turn it on below.
          </>
        }
      >
        <LiveFrame src={`${XW}/`} fullUrl={`${XW}/`} title="Neuron ride" />
      </Figure>
      <P>
        To make it work on real accounts, I connected it to the X API, which now charges per use. There&apos;s no
        free plan, only $20 in promotional credits after your first purchase. Running my own year through it twice
        cost me US$1.53, about 77 cents a run. That&apos;s fine for one person.
        <Cite href={X_PRICING}>x</Cite>
      </P>
      <P>
        Reading someone else&apos;s posts costs five times more per post, at $0.005 compared with $0.001 for your
        own, according to X&apos;s pricing docs. A heavy poster could cost far more for a single Wrapped, which is
        hard to justify for something made for fun and shared for free.
        <Cite href={X_PRICING}>x</Cite>
      </P>
      <Figure
        caption={
          <>
            <Strong>Live snippet 2.</Strong> A tiny cost calculator. Slide the number of posts and see what one
            Wrapped costs on your own account versus a stranger&apos;s, using the rates above.
          </>
        }
      >
        <CostCalculator />
      </Figure>
      <P>
        Instagram was the version I wanted most, but its main API only works for Business and Creator accounts. A
        new app also has to pass a review before strangers can use it, so ordinary users can&apos;t connect at all.
        The free alternative is asking people to download their own data and drop it in, which felt like too many
        steps and too much trust for a toy. I wouldn&apos;t do it myself.
      </P>
      <P>
        Since the data was the obstacle, I removed it. The Instagram version runs on made-up numbers with no login,
        so there&apos;s nothing to connect and nothing to give away.
      </P>
      <P>
        You press a button and fall through a wormhole of purple and blue speed lines while a date counts backwards
        through the year. Then comes a flash, a low boom, and you land on a Tuesday in March when you watched 1,043
        reels, about eleven hours.
      </P>
      <P>
        The numbers are invented, and the page says so. What I wanted was the feeling of dropping back into a day
        you&apos;d forgotten. I&apos;m still tuning how long the fall lasts and how it sounds on a real phone.
      </P>
      <Figure
        caption={
          <>
            <Strong>Live snippet 3.</Strong> The wormhole, running on sample data. Press the button, then tap through
            the three stops. Turn your sound on for the whoosh.
          </>
        }
      >
        <LiveFrame src={`${XW}/ig`} fullUrl={`${XW}/ig`} title="Wormhole" />
      </Figure>

      <H2>What I took from it</H2>
      <P>
        The parts that mattered most were the ones that cost the reader nothing. No login, no upload, no setup, so
        you reach the interesting part within seconds of opening the page.
      </P>
      <P>
        I also spent far more time on how the projects move and sound than on the data. The data was easy to
        produce, and the feeling is what a person remembers afterwards.
      </P>
      <P>
        I don&apos;t know yet whether either of these turns into anything. But I&apos;d love to see more people build
        small, odd things without a business case, put them online and show them to someone. If you make one,
        I&apos;d be glad to see it.
      </P>
    </>
  );
}
