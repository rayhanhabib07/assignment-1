# TypeScript generics

> ~8 min read · intermediate-ish · *probably has typos, sorry*

Okay so I've been learning TypeScript for a few days now and the one thing that kept making me nervous was this:

```ts
getFirst<T>(arr: T[]): T | undefined
```

Like what actually is `T`?? Is it a class? A special keyword? I genuinely had no idea. I kept skipping past it in tutorials hoping it would just make sense later.

It didn't. So I sat down and actually figured it out. Here's my attempt at explaining it in a way that would've helped me.

---

## The problem generics solve

Imagine you're writing a function that grabs the first item from an array. Simple enough:

```ts
function getFirstString(arr: string[]): string | undefined {
  return arr[0];
}

function getFirstNumber(arr: number[]): number | undefined {
  return arr[0];
}
```

Now you need one for objects. And booleans. And some custom type you made. Suddenly you've written the exact same function five times and the only thing different is the type annotation. That feels wrong, right?

> **That's the problem.** You're copy-pasting logic just to satisfy the type system. There has to be a better way.

There is! That's what generics are for.

---

## What generics actually are (my way of thinking about it)

A generic is basically a *blank space for a type* — you fill it in when you actually use the function. The `T` thing is just a placeholder. Like a variable, but for types.

```ts
function getFirst<T>(arr: T[]): T | undefined {
  return arr[0];
}

getFirst(["hello", "world"]);      // T becomes string — returns string | undefined
getFirst([10, 20, 30]);            // T becomes number — returns number | undefined
getFirst([{ id: 1 }, { id: 2 }]); // T becomes { id: number }, returns that | undefined
```

TypeScript looks at what you actually pass in, figures out what `T` should be, and then keeps track of it for you. You still get full type safety. You just wrote it once.

**My mental model:** Think of `<T>` like a fill-in-the-blank on a form. The form is printed once. Every person who fills it in puts their own name/number/etc. The form doesn't know ahead of time what they'll write — but once they do, it's locked in.

---

## You can have more than one

You're not limited to just `T`. You can have multiple type parameters. Here's a function that transforms a value from one type to another:

```ts
function transform<Input, Output>(
  value: Input,
  transformer: (val: Input) => Output
): Output {
  return transformer(value);
}

const length = transform("hello", str => str.length);
// TypeScript knows: length is a number 
```

I named them `Input` and `Output` instead of just `T` and `U` because honestly that makes way more sense to me when I'm reading the code back. You can name them anything.

---

## Constraints — when "anything" is too broad

Sometimes you want to accept many types, but not *literally anything*. Like, what if your function needs the object to have an `id` property? That's where `extends` comes in.

```ts
interface HasId {
  id: number;
}

function findById<T extends HasId>(items: T[], id: number): T | undefined {
  return items.find(item => item.id === id);
}

const users = [
  { id: 1, name: "Sami", role: "admin" },
  { id: 2, name: "Liora", role: "editor" }
];

const found = findById(users, 1);
// found is { id: number, name: string, role: string } | undefined
// TypeScript didn't forget the full shape — it kept it all 🎉
```

This was the part that surprised me the most — even though the constraint only says "must have `id`", TypeScript remembers the *entire* shape of the objects you passed in. You don't lose information.

---

## Generics on interfaces too (this is where it gets really useful)

This one changed how I think about API responses. Instead of typing every single response shape from scratch, you can do this:

```ts
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

async function fetchUser(): Promise<ApiResponse<User>> { ... }
async function fetchProduct(): Promise<ApiResponse<Product>> { ... }

const res = await fetchUser();
console.log(res.data.email); //  TypeScript knows this is a string
```

The wrapper (`status`, `message`) is defined once. The inner `data` type changes per call. No repetition, no `any`, no "wait what shape is this again".

---

## But wait... why not just use `any`?

This is what I asked when I first saw generics. Like, `any` is also flexible, right?

```ts
function getFirstBad(arr: any[]): any {
  return arr[0];
}

const result = getFirstBad(["hello"]);
result.toFixed(2); // No TypeScript error here
// ...but this crashes at runtime because strings don't have .toFixed 💥
```

> **The difference:** `any` makes TypeScript stop watching. Generics make TypeScript watch *more carefully*. With `any` you lose the whole point of TypeScript. With generics you keep it.

Once I understood that, it clicked. Generics aren't about being fancy — they're just how you stay flexible without throwing safety out the window.

---

## One more thing — you've been using generics this whole time

This is the fun realization. Every time you write `Array<string>` or `Promise<User>` or `Map<string, number>` — that's generics. TypeScript's built-in types are built on the exact same pattern.

So you didn't go from "not using generics" to "using generics". You went from "using generics without knowing it" to "actually understanding them".

---

*Anyway, hope this helped. I'm still learning so if I got something wrong feel free to correct me — I promise I won't cry. Maybe.*
