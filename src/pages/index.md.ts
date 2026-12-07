import type { APIRoute } from "astro";
import { llmsFullTxt } from "../data/llms";

/* the home page as Markdown, for agents that prefer it over HTML */
export const GET: APIRoute = () => new Response(llmsFullTxt(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
