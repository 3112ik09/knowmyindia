"use client";
import { BANSURI } from "@/lib/music/bansuri";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Bansuri from "./Bansuri";

export default function Play(opened: Opened) { return <Game {...opened} instrument={BANSURI} Picture={Bansuri} />; }
