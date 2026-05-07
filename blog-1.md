# I Used `any` to Fix a TypeScript Error. Here's Why I Regret It.

## Introduction

When I first started learning TypeScript (still learning tho!), I kept running into errors I didn't fully understand. One day, I looked for the solution of this on the internet. Where I get to know the difference of `any` and `unknown`

I used to use the `any` for the sole purpose of getting my code runable which at first was a huge deal for me. As I was completely unaware of the safty holes of the usage of any putting my code into!



I was buliding a programme and to make it runable I spammed `any` whenever I could and I was able to build it quite faster despite the safety hole of my programme, later on my programme crashed in a way that took me hours to understand what was wrong. The cause? That same `any` I used to "fix" things.

That experience made me actually sit down and understand what `any` does, why it's risky, and what `unknown` is for. This blog is what I wish someone had explained to me back then.

---

## What Even Is the Problem with `any`?

So TypeScript is supposed to help you catch mistakes before your code runs. That's the whole point of it, right?

When you type something as `any`, you're basically telling TypeScript: *"Don't worry about this one, I've got it."*

And TypeScript just... believes you. It stops checking.

```typescript
function printLength(value: any) {
  console.log(value.length);
}

printLength("hello");   // works fine, prints 5
printLength([1, 2, 3]); // works fine, prints 3
printLength(42);        // TypeScript says nothing — but crashes at runtime!
```

The number `42` doesn't have a `.length` property. But because we used `any`, TypeScript didn't warn us. The crash only happened when the code actually ran.

That's the "type safety hole" people talk about. It's not that `any` breaks your code directly — it's that it *hides* the problem until it's too late.

And the weird thing? Once something is `any`, everything that comes from it also becomes `any`:

```typescript
function getUser(): any {
  return { name: "Sami", age: 22 };
}

const user = getUser();
const upper = user.name.toUpperCase(); // fine
const broken = user.age.toUpperCase(); // TypeScript: no problem! Runtime: crash.
```

The `any` spreads. It's like a leak.

---

## `unknown` — The Honest Version of `any`

Here's something I didn't know existed for a while: `unknown`.

Both `any` and `unknown` mean "we don't know what type this is." But they handle that situation very differently.

`any` says: *"We don't know — so just allow everything."*

`unknown` says: *"We don't know — so don't allow anything until we check."*

```typescript
function printLength(value: unknown) {
  console.log(value.length); // Error! Can't use it without checking first
}
```

At first I found this annoying. But then I realised — TypeScript is *right*. I genuinely don't know if `value` has a `.length`. Why should I be allowed to use it like it does?

To actually use an `unknown` value, you have to verify it first. That process is called type narrowing.

---

## Type Narrowing — Proving to TypeScript What the Type Is

Type narrowing just means: *you check the type yourself, and TypeScript trusts your check.*

The most basic way is with `typeof`:

```typescript
function printLength(value: unknown) {
  if (typeof value === "string") {
    // Inside here, TypeScript KNOWS value is a string
    console.log(value.length); // totally fine now
  } else {
    console.log("That's not a string!");
  }
}
```

Once you're inside that `if` block, TypeScript has "narrowed" the type from `unknown` down to `string`. It tracked your check and updated what it knows about the value.

You can do the same for other types:

```typescript
function describe(value: unknown): string {
  if (typeof value === "number") {
    return `It's a number: ${value.toFixed(2)}`;
  }
  if (typeof value === "string") {
    return `It's a string: "${value.toUpperCase()}"`;
  }
  if (typeof value === "boolean") {
    return `It's a boolean: ${value}`;
  }
  return "No idea what this is";
}
```

For objects — like data coming back from an API — you can write a small function that checks the shape of the data:

```typescript
interface User {
  id: number;
  name: string;
}

function isUser(value: unknown): value is User {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "name" in value
  );
}

const data: unknown = { id: 1, name: "Rina" };

if (isUser(data)) {
  console.log(data.name); // TypeScript knows it's a User here
}
```

The `value is User` part is called a **type predicate**. It's just a way of saying: *"If this function returns true, you can treat this value as a User from here on."* TypeScript understands this and narrows the type inside the `if` block automatically.

---

## A Side-by-Side Example

Here's the same situation done with `any` vs `unknown`, so the difference is clear:

**With `any` — unsafe:**
```typescript
async function loadSettings(): Promise<any> {
  const res = await fetch('/api/settings');
  return res.json();
}

const settings = await loadSettings();
console.log(settings.theme.toUpperCase()); // maybe crashes, TypeScript doesn't care
```

**With `unknown` — safe:**
```typescript
interface Settings {
  theme: string;
  language: string;
}

function isSettings(val: unknown): val is Settings {
  return (
    typeof val === "object" &&
    val !== null &&
    "theme" in val &&
    "language" in val
  );
}

async function loadSettings(): Promise<Settings> {
  const res = await fetch('/api/settings');
  const data: unknown = await res.json();

  if (!isSettings(data)) {
    throw new Error("Settings data doesn't look right");
  }

  return data; // TypeScript is happy, and so are we
}
```

Yes, the second one is more code. But now if the API ever returns something unexpected, we know immediately — instead of getting a random crash somewhere else.

---

## Conclusion

I used to think TypeScript errors were the language being unnecessarily strict. Now I see them differently. They're TypeScript trying to help before something actually breaks.

`any` turns that help off. `unknown` keeps it on, but asks you to verify things before using them. And type narrowing is how you do that in a way TypeScript understands.

It took me a real bug to learn this properly. Hopefully this saves you from going through the same thing.
