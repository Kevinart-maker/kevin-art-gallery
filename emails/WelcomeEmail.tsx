import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

export const WelcomeEmail = () => (
  <Html>
    <Head />
    <Preview>Hey, I&apos;m Kevin.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img 
          src="https://kevinodeyemi.com/avatar.png" 
          alt="Kevin" 
          width={50} 
          height={50} 
          style={avatar}
        />
        <Heading style={h1}>Hey, I&apos;m Kevin.</Heading>
        <Text style={text}>
          Thanks for subscribing to my newsletter. I&apos;m a Design Engineer 
          helping ambitious leaders design and build products for the future.
        </Text>
        <Text style={text}>
          I&apos;ll be sharing what I&apos;m working on, new posts, and interesting resources 
          directly to your inbox.
        </Text>
        <Section style={buttonContainer}>
          <Link
            style={button}
            href="https://kevinodeyemi.com"
          >
            Visit Portfolio
          </Link>
        </Section>
        <Text style={footer}>
          Odeyemi Kevin • Design Engineer
        </Text>
      </Container>
    </Body>
  </Html>
);

export default WelcomeEmail;

const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "20px 0 48px",
  maxWidth: "560px",
};

const avatar = {
  borderRadius: "50%",
  marginBottom: "10px",
};

const h1 = {
  fontSize: "24px",
  fontWeight: "bold",
  padding: "0",
  margin: "10px 0 20px 0",
  color: "#1a1a1a",
};

const text = {
  fontSize: "16px",
  lineHeight: "26px",
  color: "#4a4a4a",
};

const buttonContainer = {
  margin: "32px 0",
};

const button = {
  backgroundColor: "#000000",
  borderRadius: "5px",
  color: "#fff",
  fontSize: "16px",
  fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  width: "100%",
  padding: "12px",
};

const footer = {
  color: "#8898aa",
  fontSize: "12px",
  marginTop: "48px",
};
