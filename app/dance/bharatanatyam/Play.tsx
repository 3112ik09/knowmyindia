"use client";
import { BHARATANATYAM } from "@/lib/dance/bharatanatyam";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Stage from "./Stage";

export default function Play(opened: Opened) { return <Game dance={BHARATANATYAM} Stage={Stage} opened={opened} />; }
