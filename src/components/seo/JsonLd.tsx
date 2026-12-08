type JsonLdProps = {
  data: unknown;
};

export default function JsonLd({ data }: JsonLdProps) {
  // Évite qu'une chaîne issue du contenu public puisse fermer la balise script.
  const serialized = JSON.stringify(data);
  const json = (serialized ?? "null").replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
