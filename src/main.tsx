/**
 * main.tsx
 * 
 * React 애플리케이션 엔트리 포인트
 * - DOM에 App 컴포넌트 마운트
 * - 전역 CSS 스타일 import
 */

import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
