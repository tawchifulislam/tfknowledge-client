import Container from './Container';

export default function InfoPage({ title, intro, sections }) {
  return (
    <Container className="max-w-2xl py-6 sm:py-10">
      <h1 className="font-display text-3xl text-text sm:text-4xl">{title}</h1>
      <p className="mt-3 text-text-muted">{intro}</p>
      {sections.map(([heading, body]) => (
        <section key={heading} className="mt-8">
          <h2 className="font-display text-xl text-text">{heading}</h2>
          <p className="mt-2 leading-relaxed text-text-muted">{body}</p>
        </section>
      ))}
    </Container>
  );
}
