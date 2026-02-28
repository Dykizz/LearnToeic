import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <Button size="lg" variant="destructive" className="rounded-md">
        Hello World
      </Button>
      <div className="my-4 rounded-md bg-destructive">Hi</div>
      <p className="text-sm text-primary">
        This is a demo of the{" "}
        <a
          href="https://ui.shadcn.com/"
          target="_blank"
          className="underline underline-offset-4"
        >
          shadcn/ui
        </a>{" "}
        component library.
      </p>
    </div>
  );
}
