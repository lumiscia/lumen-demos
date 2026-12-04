import { spec } from "@lumen-demos/bench-workload/sections/startup";
import { registerTimeline } from "../../browser.js";

registerTimeline(spec.id, window.gsap.timeline({ paused: true }));
