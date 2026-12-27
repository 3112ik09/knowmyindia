"use client";
import { DOLLU_KUNITHA } from "@/lib/dance/dollu-kunitha";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Stage from "./Stage";

export default function Play(opened: Opened) { return <Game dance={DOLLU_KUNITHA} Stage={Stage} opened={opened} />; }
