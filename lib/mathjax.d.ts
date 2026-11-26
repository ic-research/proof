declare module "mathjax" {
  const MathJax: {
    init: (config: unknown) => Promise<unknown>;
    tex2svgPromise: (source: string, options?: { display?: boolean }) => Promise<unknown>;
    asciimath2svgPromise: (source: string, options?: { display?: boolean }) => Promise<unknown>;
    startup: { adaptor: { serializeXML: (node: unknown) => string } };
  };
  export default MathJax;
}
