"use client";
import { CHERAW } from "@/lib/dance/cheraw";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Stage from "./Stage";

export default function Play(opened: Opened) { return <Game dance={CHERAW} Stage={Stage} opened={opened} />; }
