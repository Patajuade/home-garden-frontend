import * as z from "zod";

// By default, Zod runs code made from text, which the security policy blocks.
z.config({ jitless: true });
