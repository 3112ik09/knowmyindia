"use client";
import { BHANGRA } from "@/lib/dance/bhangra";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Stage from "./Stage";

export default function Play(opened: Opened) { return <Game dance={BHANGRA} Stage={Stage} opened={opened} />; }
