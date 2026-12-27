"use client";
import { GARBA } from "@/lib/dance/dances";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Stage from "./Stage";

export default function Play(opened: Opened) { return <Game dance={GARBA} Stage={Stage} opened={opened} />; }
