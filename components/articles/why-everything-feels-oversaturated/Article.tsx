import { H2, P, Strong, Cite, OL, LI } from "../Prose";
import { MajorityFigure, LoudFewFigure, GuessFigure } from "./Figures";

const LERMAN = "https://pmc.ncbi.nlm.nih.gov/articles/PMC4757419";
const MIT = "https://www.technologyreview.com/2015/06/30/167264/the-social-network-illusion-that-tricks-your-mind/";
const PEW = "https://www.pewresearch.org/decoded/2021/02/25/contending-with-the-80-20-rule-when-studying-online-behavior/";
const PBS = "https://www.pbs.org/newshour/show/how-a-small-but-vocal-minority-of-social-media-users-distort-reality-and-sow-division";
const TOXIC = "https://www.ssnl.stanford.edu/_files/ugd/3ed582_ce0aa92bcd564da691d811657cdc3567.pdf";
const NATURE = "https://www.nature.com/articles/s41586-023-06297-w";
const NPR = "https://npr.org/2023/07/27/1190383104/new-study-shows-just-how-facebooks-algorithm-shapes-conservative-and-liberal-bub";
const SYR = "https://www.maxwell.syr.edu/research/article/like-minded-sources-on-facebook-are-prevalent-but-not-polarizing";
const MPIB = "https://www.mpib-berlin.mpg.de/other-highlights/online-discussions";
const SILENCE = "https://arxiv.org/pdf/2502.00952";

export default function WhyEverythingFeelsOversaturated() {
  return (
    <>
      <P className="mt-[24px]">
        Open X or LinkedIn and it looks like everyone is building the same AI wrapper, launching the same course or
        chasing the same niche. Every idea I have seems to be taken already, and the obvious conclusion is that
        there&apos;s no room left.
      </P>
      <P>
        I think that conclusion is mostly wrong. The feeling is real, but it comes from how social networks and feeds
        work, not from how crowded the world actually is. Researchers have been measuring this for years, and the
        evidence points the same way.
      </P>

      <H2>Rare things look common</H2>
      <P>
        In 2016, Kristina Lerman and her team at USC published a paper on what they called the majority illusion.
        They showed that the shape of a network alone can distort what people see, &ldquo;making a behavior appear far
        more common locally than it is globally.&rdquo;
        <Cite href={LERMAN}>PLOS ONE</Cite>
      </P>
      <P>
        The trick is that a few accounts are followed by almost everyone. When those few post something, it lands in
        nearly every feed at once.
      </P>
      <MajorityFigure />
      <P>
        What matters isn&apos;t how many people post. It&apos;s who. If the same 3 posts came from ordinary accounts,
        almost nobody would notice. MIT Technology
        Review described it as a local impression that something is common while the bigger picture is completely
        different.
        <Cite href={MIT}>MIT Tech Review</Cite>
      </P>

      <H2>A few people do most of the talking</H2>
      <P>
        The second reason is simpler. Most people online never post. A small group posts constantly, and their output
        becomes your picture of reality.
      </P>
      <P>
        Pew Research Center found that the most active 10% of US adults on Twitter wrote 80% of the tweets from that
        group.
        <Cite href={PEW}>Pew</Cite> NYU psychologist Jay Van Bavel and his co-authors describe social media as
        &ldquo;more like a funhouse mirror distorted by a small but vocal minority.&rdquo;
        <Cite href={PBS}>PBS</Cite>
      </P>
      <LoudFewFigure />
      <P>
        It also bends what we think other people are like. In one study, people guessed that 43% of Reddit users had
        posted severely toxic comments. Platform data showed that most harmful content comes from small, very active
        groups of about 3 to 7% of users.
        <Cite href={TOXIC}>Study</Cite> Try it yourself before reading on.
      </P>
      <GuessFigure />
      <P>
        The same thing happens with any trend. A few hundred builders posting every day about the same idea can make it
        feel like the whole industry has moved in. Most people are watching quietly, and many aren&apos;t in that space
        at all.
      </P>

      <H2>The feed narrows it further</H2>
      <P>
        Feeds then filter that skewed sample even more. They show you more of what you and people like you engage
        with, so your corner of the internet gets smaller and more alike over time.
      </P>
      <P>
        The best evidence comes from a 2023 project between Meta and 17 outside researchers, published in Nature and
        Science. One paper used data from every active adult Facebook user in the US, and its title says it plainly:
        &ldquo;Like-minded sources on Facebook are prevalent but not polarizing.&rdquo;
        <Cite href={NATURE}>Nature</Cite> NPR reported that people sat in their own news bubbles more on Facebook than
        elsewhere online.
        <Cite href={NPR}>NPR</Cite>
      </P>
      <P>
        There&apos;s an honest catch. When the researchers cut like-minded content by about a third for 23,377 users,
        their beliefs didn&apos;t measurably change.
        <Cite href={SYR}>Syracuse</Cite> So the bubble clearly exists, but whether it rewires how we think is still
        debated. The strong point is about what we see, not what we believe.
      </P>

      <H2>The quiet majority stays quiet</H2>
      <P>
        The last piece is who doesn&apos;t post. Researchers at the Max Planck Institute put it simply: &ldquo;Online
        discussions are often dominated by a small group of active users.&rdquo;
        <Cite href={MPIB}>Max Planck</Cite>
      </P>
      <P>
        A study on the spiral of silence found that people who think their view is in the minority stay quiet 72.1% of
        the time.
        <Cite href={SILENCE}>arXiv</Cite> So the opinions you never see aren&apos;t always rare. They&apos;re often just
        unspoken.
      </P>
      <P>
        For builders this cuts both ways. A space can look crowded because loud people are in it, and real demand can
        look small because the people who need a solution aren&apos;t posting about it.
      </P>

      <H2>How I check if a space is really full</H2>
      <P>My feed is a bad market research tool, so this is what I look at instead.</P>
      <OL>
        <LI><Strong>Talk to the people with the problem.</Strong> If they use spreadsheets, WhatsApp or nothing at all, the space isn&apos;t full, whatever Twitter says.</LI>
        <LI><Strong>Count paying customers, not posts.</Strong> Ten launches on Product Hunt isn&apos;t ten businesses.</LI>
        <LI><Strong>Look outside my bubble.</Strong> Reddit, niche forums, industry groups and other countries are often missing from tech Twitter.</LI>
        <LI><Strong>Remember who posts.</Strong> The loudest builders are a small, very online group. Real buyers are mostly quiet.</LI>
        <LI><Strong>Pick a specific slice.</Strong> A busy category still has groups nobody serves well.</LI>
      </OL>

      <H2>What I took from it</H2>
      <P>
        Everything feels oversaturated because three things stack up. The shape of the network makes rare things look
        common, a small group of heavy posters makes most of what we see, and feeds narrow that view to people like us.
        None of them tell you how crowded a market really is.
      </P>
      <P>
        So when an idea feels taken, I treat that as a feeling to test, not a fact. The answer is usually out there
        with the people I want to serve, not in the feed.
      </P>
    </>
  );
}
