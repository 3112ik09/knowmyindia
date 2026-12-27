"use client";
import { BIHU } from "@/lib/dance/bihu";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Stage from "./Stage";

export default function Play(opened: Opened) { return <Game dance={BIHU} Stage={Stage} opened={opened} />; }
