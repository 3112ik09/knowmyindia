"use client";
import { EKTARA } from "@/lib/music/ektara";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Ektara from "./Ektara";

export default function Play(opened: Opened) { return <Game {...opened} instrument={EKTARA} Picture={Ektara} />; }
