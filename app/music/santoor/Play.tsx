"use client";
import { SANTOOR } from "@/lib/music/santoor";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Santoor from "./Santoor";

export default function Play(opened: Opened) { return <Game {...opened} instrument={SANTOOR} Picture={Santoor} />; }
