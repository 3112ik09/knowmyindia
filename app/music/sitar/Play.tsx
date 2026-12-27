"use client";
import { SITAR } from "@/lib/music/sitar";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Sitar from "./Sitar";

export default function Play(opened: Opened) { return <Game {...opened} instrument={SITAR} Picture={Sitar} />; }
