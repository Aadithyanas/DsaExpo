import React, { useEffect } from "react";
import { View, StyleSheet, Dimensions, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  runOnJS,
  Easing,
  interpolate,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

type RootStackParamList = { Intro: undefined; Home: undefined };
type Nav = NativeStackNavigationProp<RootStackParamList, "Intro">;

const { width: W, height: H } = Dimensions.get("window");

// Timings
const TEXT_DONE_AT  = 1800;   
const ZOOM_DELAY    = 600;    
const ZOOM_START    = TEXT_DONE_AT + ZOOM_DELAY; 
const ZOOM_DURATION = 900;

/* ─────────────────────────────────────────────────────────
   Web HTML — (Unchanged, already waits for message)
───────────────────────────────────────────────────────── */
const INTRO_HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:100%;height:100%;overflow:hidden;background:#eef2ff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;}
  #wrap{display:flex;flex-direction:column;align-items:center;transform-origin:center center;}
  #dsaSvg{overflow:visible;filter:drop-shadow(0 0 18px rgba(79,70,229,0.22));}
  .sk{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:7;}
  .ex-row{display:flex;align-items:center;justify-content:center;margin-top:14px;}
  .el{display:inline-block;font-size:22px;font-weight:800;letter-spacing:7px;color:#1a1a1a;opacity:0;}
  #tg{font-size:11px;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:#555;opacity:0;margin-top:10px;}
</style>
</head>
<body>
<div id="wrap">
  <svg id="dsaSvg" viewBox="0 0 340 110" style="width:min(340px,80vw);height:auto">
    <line class="sk" x1="10" y1="10" x2="10" y2="100" stroke="#4f46e5"/>
    <line class="sk" x1="10" y1="10" x2="45" y2="10" stroke="#4f46e5"/>
    <line class="sk" x1="10" y1="100" x2="45" y2="100" stroke="#4f46e5"/>
    <path class="sk" d="M45 10Q92 10 92 55Q92 100 45 100" stroke="#4f46e5"/>
    <path class="sk" d="M215 18Q215 8 205 8L135 8Q122 8 122 20L122 48Q122 60 135 60L205 60Q218 60 218 70L218 92Q218 104 205 104L135 104Q122 104 122 92" stroke="#7c3aed"/>
    <line class="sk" x1="252" y1="100" x2="290" y2="8" stroke="#6366f1"/><line class="sk" x1="290" y1="8" x2="328" y2="100" stroke="#6366f1"/><line class="sk" x1="263" y1="72" x2="317" y2="72" stroke="#6366f1"/>
  </svg>
  <div class="ex-row"><span class="el">E</span><span class="el">X</span><span class="el">P</span><span class="el">L</span><span class="el">O</span><span class="el">R</span><span class="el">E</span><span class="el">R</span></div>
  <div id="tg">Visualize · Trace · Master</div>
</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js"></script>
<script>
  function startZoom() {
    anime({
      targets: '#wrap', scale: [1, 80], opacity: [1, 0], duration: 900, easing: 'easeInExpo',
      complete: () => window.parent.postMessage({ type: 'INTRO_DONE' }, '*')
    });
  }
  anime({
    targets: '.sk', strokeDashoffset: [anime.setDashoffset, 0], duration: 800, easing: 'easeInOutCubic',
    complete: () => {
      anime({
        targets: '.el', opacity: [0, 1], translateY: [-20, 0], delay: anime.stagger(60), duration: 400, easing: 'easeOutBack',
        complete: () => {
          anime({ targets: '#tg', opacity: [0, 1], duration: 300, easing: 'easeOutQuad', complete: () => setTimeout(startZoom, 600) });
        }
      });
    }
  });
</script>
</body>
</html>`;

/* ─────────────────────────────────────────────────────────
   SpringLetter
───────────────────────────────────────────────────────── */
const SpringLetter = ({ char, color, delay }: { char: string; color: string; delay: number }) => {
  const entry = useSharedValue(0);
  useEffect(() => {
    entry.value = withDelay(delay, withTiming(1, { duration: 600, easing: Easing.out(Easing.back(1.5)) }));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: entry.value,
    transform: [
      { translateY: interpolate(entry.value, [0, 1], [-20, 0]) },
      { scale: interpolate(entry.value, [0, 1], [0.5, 1]) },
    ],
  }));

  return (
    <Animated.Text style={[style, { fontSize: 90, fontWeight: "900", marginHorizontal: 4, color }]}>
      {char}
    </Animated.Text>
  );
};

/* ─────────────────────────────────────────────────────────
   IntroScreen
───────────────────────────────────────────────────────── */
export default function IntroScreen() {
  const navigation = useNavigation<Nav>();
  const goHome = () => navigation.replace("Home" as never);

  const zoomScale   = useSharedValue(1);
  const zoomOpacity = useSharedValue(1);
  const taglOp      = useSharedValue(0);

  useEffect(() => {
    // 1. Tagline entrance
    taglOp.value = withDelay(1400, withTiming(1, { duration: 300 }));

    // 2. The Zoom Out Sequence
    // We trigger scale and opacity. We ONLY call goHome when the scale finishes.
    zoomScale.value = withDelay(
      ZOOM_START,
      withTiming(80, {
        duration: ZOOM_DURATION,
        easing: Easing.in(Easing.exp),
      }, (finished) => {
        setTimeout(() => {
      runOnJS(goHome)();
    }, 120);
      })
    );

    zoomOpacity.value = withDelay(
      ZOOM_START,
      withTiming(0, {
        duration: ZOOM_DURATION,
        easing: Easing.in(Easing.exp),
      })
    );
  }, []);

  const groupStyle = useAnimatedStyle(() => ({
    opacity: zoomOpacity.value,
    transform: [
      { perspective: 1000 }, // Added perspective for smoother high-scale rendering
      { scale: zoomScale.value }
    ],
  }));

  const taglStyle = useAnimatedStyle(() => ({ opacity: taglOp.value }));

  if (Platform.OS === "web") {
    return (
      <View style={styles.root}>
        <iframe
          style={{ width: "100%", height: "100%", border: "none" }}
          srcDoc={INTRO_HTML}
          onLoad={() => {
            const handleMsg = (e: MessageEvent) => {
              if (e.data?.type === "INTRO_DONE") {
                window.removeEventListener("message", handleMsg);
                goHome();
              }
            };
            window.addEventListener("message", handleMsg);
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.container, groupStyle]}>
        <View style={styles.dsaRow}>
          <SpringLetter char="D" color="#4f46e5" delay={0} />
          <SpringLetter char="S" color="#7c3aed" delay={200} />
          <SpringLetter char="A" color="#6366f1" delay={400} />
        </View>
        <Animated.Text style={[styles.tagline, taglStyle]}>
          VISUALIZE · TRACE · MASTER
        </Animated.Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#eef2ff",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  container: {
    alignItems: "center",
    justifyContent: "center",
    // Adding absolute positioning helps ensure the scale origin is dead-center
    position: 'absolute', 
  },
  dsaRow: {
    flexDirection: "row",
  },
  tagline: {
    marginTop: 20,
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    letterSpacing: 4,
  },
});