"use client";
import { JAL_TARANG } from "@/lib/music/jal-tarang";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import JalTarang from "./JalTarang";

export default function Play(opened: Opened) { return <Game {...opened} instrument={JAL_TARANG} Picture={JalTarang} />; }
