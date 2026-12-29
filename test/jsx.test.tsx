import { describe, it } from "jsr:@std/testing@^1/bdd";
import { expect } from "jsr:@std/expect@^1";
import { h } from "npm:hastscript@9.0.0";
import type { JSXChild, JSXChildren } from "../jsx-runtime.ts";

describe("JSX runtime", () => {
  it("generates simple tags", () => {
    expect(<p>Hello</p>).toEqual(h("p", "Hello"));
  });
  it("can generate simple fragments", () => {
    expect(<>Hello</>).toEqual(h(null, "Hello"));
  });
  it("can generate fragments with multiple elements", () => {
    expect(
      <>
        Hello, <em>World</em>
      </>,
    ).toEqual(h(null, "Hello, ", h("em", "World")));
  });

  it("flattens fragments within mixed elements and fragments", () => {
    expect(
      <>
        Hello<>
          World<b>!</b>
        </>
      </>,
    ).toEqual(h(null, "Hello", "World", h("b", "!")));
  });

  it("flattens fragments within fragments even if that is all there is", () => {
    expect(
      <>
        Hello<>World</>
      </>,
    ).toEqual(h(null, "Hello", "World"));
  });

  it("deeply flattens fragments within fragments", () => {
    expect(
      <>
        Hello
        <>
          to <em>the</em>
          <>
            world <>!</>
          </>
        </>
      </>,
    ).toEqual(h(null, "Hello", "to ", h("em", "the"), "world ", "!"));
  });

  it("can embed numeric expressions inside", () => {
    expect(<title>A tale of {1 + 1} cities</title>)
      .toEqual(h("title", "A tale of ", "2", " cities"));
  });

  it("can embed numeric expressions inside a fragment", () => {
    expect(<>A tale of {1 + 1} cities</>).toEqual(
      h(null, "A tale of ", 2, " cities"),
    );
  });

  it("ignores boolean expressions inside", () => {
    expect(<title>{false} witness</title>).toEqual(
      h("title", " witness"),
    );
    expect(<title>{true} love</title>).toEqual(
      h("title", " love"),
    );
  });

  it("ignores undefined", () => {
    expect(<title>{undefined} behavior</title>).toEqual(
      h("title", " behavior"),
    );
  });

  it("ignores null", () => {
    expect(<title>{null} hypothesis</title>).toEqual(
      h("title", " hypothesis"),
    );
  });

  it("allows embedded exmpressions that return elements", () => {
    expect(<ul>{[1, 2, 3].map((i) => <li>{i}</li>)}</ul>).toEqual(
      h("ul", h("li", "1"), h("li", "2"), h("li", "3")),
    );
  });

  it("allows embedded fragments", () => {
    const numbers = (
      <>
        <li>1</li>
        <li>2</li>
        <li>3</li>
      </>
    );
    expect(<ul>{numbers}</ul>).toEqual(
      h("ul", h("li", "1"), h("li", "2"), h("li", "3")),
    );
  });

  it("allows spreading of embedded arrays", () => {
    expect(<ul>{...[1, 2, 3].map((i) => <li>{i}</li>)}</ul>).toEqual(
      h("ul", h("li", "1"), h("li", "2"), h("li", "3")),
    );
    expect(
      <ul>
        <li>0</li>
        {...[1, 2, 3].map((i) => <li>{i}</li>)}
      </ul>,
    ).toEqual(h("ul", h("li", "0"), h("li", "1"), h("li", "2"), h("li", "3")));
  });

  it("passes the key attribute", () => {
    function DLEntry(props: { key: string; value: string }): JSX.Element {
      return (
        <>
          <dt>{props.key}</dt>
          <dd>{props.value}</dd>
        </>
      );
    }
    expect(
      <dl>
        <DLEntry key="The Hobbit" value="There and Back Again" />
      </dl>,
    ).toEqual(
      h("dl", h("dt", "The Hobbit"), h("dd", "There and Back Again")),
    );
  });

  it("aliases class -> className", () => {
    let el = <div class="button" />;
    //@ts-expect-error yo.
    expect(el.properties.className).toEqual("button");
  });

  it("does not keep `class` next to `className` (#15)", () => {
    let el = <div class="test">Hello World</div>;
    //@ts-expect-error properties are not typed on JSX.Element
    expect(el.properties).toEqual({ className: "test" });

    let tpl = <template class="tpl">foo</template>;
    //@ts-expect-error properties are not typed on JSX.Element
    expect(tpl.properties).toEqual({ className: "tpl" });
  });

  it("supports <template>", () => {
    expect(<template>foo</template>).toEqual(h("template", "foo"));
  });

  it("strips <!DOCTYPE> from element children", () => {
    const root: JSXChild = { type: "root", children: [{ type: "doctype" }] };
    expect(<>{root}</>).toEqual(root);
    expect(<div>{root}</div>).toEqual(h("div"));
    expect(<template>{root}</template>).toEqual(h("template", root));
  });

  it("allows components returning primitives or arrays", () => {
    const Id = ({ children }: { children?: JSXChildren }) => children;
    expect(<Id />).toEqual(<></>);
    expect(<Id>{1}</Id>).toEqual(<>{1}</>);
    expect(<Id>s {1}</Id>).toEqual(<>s {1}</>);
  });
});
