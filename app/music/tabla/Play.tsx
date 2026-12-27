"use client";
import { TABLA } from "@/lib/music/instruments";
import type { Opened } from "../../place/visit/open";
import Game from "../game/Game";
import Tabla from "./Tabla";

export default function Play(opened: Opened) { return <Game {...opened} instrument={TABLA} Picture={Tabla} />; }
