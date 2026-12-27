"use client";
import { SHEHNAI } from "@/lib/music/shehnai";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Shehnai from "./Shehnai";

export default function Play(opened: Opened) { return <Game {...opened} instrument={SHEHNAI} Picture={Shehnai} />; }
