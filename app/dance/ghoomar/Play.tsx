"use client";
import { GHOOMAR } from "@/lib/dance/ghoomar";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Stage from "./Stage";

export default function Play(opened: Opened) { return <Game dance={GHOOMAR} Stage={Stage} opened={opened} />; }
