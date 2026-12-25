"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { GameStats } from "@/components/GameStats";
import { DiceExpression } from "@/components/DiceExpression";
import { GridButtons } from "@/components/GridButtons";
import { GameControls } from "@/components/GameControls";
import { GameOverMessage } from "@/components/GameOverMessage";
import { calculateService } from "@/services/calculate/CalculateService";
import { BackButton } from "@/components/BackButton";
import { QuitDialog } from "@/components/QuitDialog";
import { useNavigation } from "@/hooks/useNavigation";
import type { Round } from "@/services/firebase/FirebaseService";
import { recordMatch } from "@/services/match/recordMatch";
import { useMuted } from "@/hooks/useMuted";
import { tocar, type Som } from "@/lib/sons";

/** Duração de cada partida em segundos (5 minutos). */
const GAME_DURATION_SECONDS = 5 * 60;

const INITIAL_LIVES = 3;

/** Espera entre a jogada e os novos dados. */
const ROUND_DELAY_MS = 1000;

const possibleNumbers = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
  22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
  41, 42, 44, 45, 48, 50, 54, 55, 60, 64, 66, 72, 75, 80, 90, 96, 100, 108, 120,
  125, 144, 150, 180,
];

export default function ContiGoGame() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [quitting, setQuitting] = useState(false);
  // O servidor não sabe se há conta: o recorde só aparece depois que a página monta.
  const [mounted, setMounted] = useState(false);

  const [errors, setErrors] = useState(INITIAL_LIVES);
  const [successes, setSuccesses] = useState(0);
  const [generalTimer, setGeneralTimer] = useState(GAME_DURATION_SECONDS);
  const [diceValues, setDiceValues] = useState(["", "", ""]);
  const [gridValues, setGridValues] = useState<number[]>([]);
  const [remainNumbers, setRemainNumbers] = useState<number[]>([]);
  const [authenticatedButtons, setAuthenticatedButtons] = useState<number[]>(
    [],
  );
  const [allDisabled, setAllDisabled] = useState(false);
  const [showExpressions, setShowExpressions] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useMuted();
  /** Só para a tela: casa que mostra o X até a próxima rodada. */
  const [wrongValue, setWrongValue] = useState<number | null>(null);
  const [rounds, setRounds] = useState<Round[]>([]);

  // Refs: valem na hora, mesmo em cliques seguidos antes da próxima renderização.
  const isPlayingRef = useRef(false);
  const roundLockedRef = useRef(false);
  const livesRef = useRef(INITIAL_LIVES);
  const nextRoundRef = useRef<ReturnType<typeof setTimeout>>();
  const roundsRef = useRef<Round[]>([]);
  const timeLeftRef = useRef(GAME_DURATION_SECONDS);
  timeLeftRef.current = generalTimer;

  useEffect(() => () => clearTimeout(nextRoundRef.current), []);
  useEffect(() => {
    setMounted(true);
  }, []);

  function removeNumber(num: number, remainNumbers: number[]) {
    const index = remainNumbers.indexOf(num);
    if (index !== -1) {
      setRemainNumbers(remainNumbers.filter((_, i) => i !== index));
    } else {
      console.log(`Number ${num} not found in array.`);
    }
  }

  function verifyNumbers(remainNumbers: number[]) {
    for (let i = 0; i < remainNumbers.length; i++) {
      const result = calculateService.resolve(
        parseInt(diceValues[0]),
        parseInt(diceValues[1]),
        parseInt(diceValues[2]),
        remainNumbers[i],
      );
      if (result.valueFound) {
        return true;
      }
    }
    return false;
  }

  const playAudio = useCallback(
    (audioKey: Som) => {
      if (!muted) tocar(audioKey);
    },
    [muted],
  );

  const generateNewNumbers = useCallback(() => {
    const newDiceValues = Array(3)
      .fill(0)
      .map(() => Math.floor(Math.random() * 6) + 1);
    setDiceValues(newDiceValues.map(String));
    setShowExpressions(true);
    setWrongValue(null);
  }, []);

  const scheduleNextRound = useCallback(() => {
    nextRoundRef.current = setTimeout(() => {
      roundLockedRef.current = false;
      setAllDisabled(false);
      generateNewNumbers();
    }, ROUND_DELAY_MS);
  }, [generateNewNumbers]);

  const startNewGame = useCallback(() => {
    clearTimeout(nextRoundRef.current);
    isPlayingRef.current = true;
    roundLockedRef.current = false;
    livesRef.current = INITIAL_LIVES;
    roundsRef.current = [];
    setRounds([]);
    setErrors(INITIAL_LIVES);
    setSuccesses(0);
    setGeneralTimer(GAME_DURATION_SECONDS);
    setIsPlaying(true);
    setGameOver(false);
    generateNewNumbers();
    setGridValues(possibleNumbers.sort(() => Math.random() - 0.5).slice(0, 64));
    setAuthenticatedButtons([]);
    setRemainNumbers(possibleNumbers);
    setAllDisabled(false);
    playAudio("gameStart");
  }, [generateNewNumbers, playAudio]);

  const endGame = useCallback((finalScore: number = successes) => {
    if (!isPlayingRef.current) return;
    isPlayingRef.current = false;
    clearTimeout(nextRoundRef.current);
    setIsPlaying(false);
    setGameOver(true);
    setQuitting(false);
    setAllDisabled(true);

    // Lidos dos refs: o estado deste fechamento pode ser o de uma rodada anterior.
    const match = {
      date: new Date(),
      score: finalScore,
      errors: INITIAL_LIVES - livesRef.current,
      duration: String(GAME_DURATION_SECONDS - timeLeftRef.current),
      rounds: roundsRef.current,
    };
    queueMicrotask(async () => {
      if (!user) return;
      await recordMatch(user, match);
    });
  }, [successes, user]);

  useEffect(() => {
    if (gameOver || !isPlaying) {
      return;
    }

    const timer = setInterval(() => {
      if (!isPlaying) return;
      setGeneralTimer((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          timeLeftRef.current = 0;
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [gameOver, endGame, isPlaying]);

  /** Trava a rodada. Devolve false se não há partida ou se a rodada já teve jogada. */
  const lockRound = useCallback(() => {
    if (!isPlayingRef.current || roundLockedRef.current) return false;
    roundLockedRef.current = true;
    setAllDisabled(true);
    return true;
  }, []);

  const loseLife = useCallback(() => {
    livesRef.current -= 1;
    setErrors(livesRef.current);
    playAudio("wrongAnswer");
    if (livesRef.current <= 0) endGame();
    else scheduleNextRound();
  }, [endGame, playAudio, scheduleNextRound]);

  const handleGridItemClick = useCallback(
    (value: number) => {
      if (!lockRound()) return;

      const { valueFound } = calculateService.resolve(
        parseInt(diceValues[0]),
        parseInt(diceValues[1]),
        parseInt(diceValues[2]),
        value,
      );

      roundsRef.current = [...roundsRef.current, {
        dice_1: parseInt(diceValues[0]),
        dice_2: parseInt(diceValues[1]),
        dice_3: parseInt(diceValues[2]),
        choosed_value: value,
        time: generalTimer,
        success: valueFound,
        errors: errors,
        createdAt: new Date(),
      }];
      setRounds(roundsRef.current);

      if (!valueFound) {
        setWrongValue(value);
        loseLife();
        return;
      }

      const score = successes + 1;
      setSuccesses(score);
      setAuthenticatedButtons((prev) => [...prev, value]);
      removeNumber(value, remainNumbers);
      playAudio("correctAnswer");
      if (score === gridValues.length) endGame(score);
      else scheduleNextRound();
    },
    [diceValues, endGame, loseLife, playAudio, scheduleNextRound],
  );

  const handleSkipClick = useCallback(() => {
    if (!lockRound()) return;

    if (verifyNumbers(remainNumbers)) {
      loseLife();
    } else {
      playAudio("correctAnswer");
      scheduleNextRound();
    }
  }, [diceValues, loseLife, playAudio, scheduleNextRound]);

  const isAuthenticated = (value: number) =>
    authenticatedButtons.includes(value);
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  const goHome = () => navigation.navigateTo("/");

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="jogo flex-grow">
        <div className="jogo-conta">
          <BackButton
            label="Sair"
            onBack={() => (isPlaying ? setQuitting(true) : goHome())}
          />
          {mounted && user && <span>Recorde {user.best_score?.value ?? 0}</span>}
        </div>
        <GameStats
          errors={errors}
          successes={successes}
          generalTimer={generalTimer}
          formatTime={formatTime}
          duration={GAME_DURATION_SECONDS}
          maxLives={INITIAL_LIVES}
          isPlaying={isPlaying}
        />
        <DiceExpression
          diceValues={diceValues}
          showExpressions={showExpressions}
        />
        <div className="palco" data-errou={wrongValue !== null || undefined}>
          <GridButtons
            gridValues={gridValues}
            isAuthenticated={isAuthenticated}
            handleGridItemClick={handleGridItemClick}
            allDisabled={allDisabled}
            wrongValue={wrongValue}
          />
          <GameOverMessage
            gameOver={gameOver}
            points={successes}
            onNew={startNewGame}
            onHome={goHome}
          />
        </div>
        <GameControls
          gameOver={gameOver}
          startNewGame={startNewGame}
          handleSkipClick={handleSkipClick}
          skipDisabled={!isPlaying || allDisabled}
          muted={muted}
          toggleMute={() => setMuted(!muted)}
          rounds={rounds}
        />
      </main>
      {quitting && isPlaying && (
        <QuitDialog
          points={successes}
          onStay={() => setQuitting(false)}
          onQuit={goHome}
        />
      )}
    </div>
  );
}
