import React, { useEffect, useState } from "react";
import { Pedra } from "./visual/Pedra";

const expressions = [
  { before: "", middle1: "", middle2: "", after: "" },
  { before: "", middle1: "+", middle2: "+", after: "" },
  { before: "", middle1: "+", middle2: "-", after: "" },
  { before: "", middle1: "+", middle2: "*", after: "" },
  { before: "", middle1: "+", middle2: "/", after: "" },
  { before: "", middle1: "-", middle2: "+", after: "" },
  { before: "", middle1: "-", middle2: "-", after: "" },
  { before: "", middle1: "-", middle2: "*", after: "" },
  { before: "", middle1: "-", middle2: "/", after: "" },
  { before: "", middle1: "*", middle2: "+", after: "" },
  { before: "", middle1: "*", middle2: "-", after: "" },
  { before: "", middle1: "*", middle2: "*", after: "" },
  { before: "", middle1: "*", middle2: "/", after: "" },
  { before: "", middle1: "/", middle2: "+", after: "" },
  { before: "", middle1: "/", middle2: "-", after: "" },
  { before: "", middle1: "/", middle2: "*", after: "" },
  { before: "", middle1: "/", middle2: "/", after: "" },
  { before: "(", middle1: "+", middle2: ") +", after: "" },
  { before: "(", middle1: "+", middle2: ") -", after: "" },
  { before: "(", middle1: "+", middle2: ") *", after: "" },
  { before: "(", middle1: "+", middle2: ") /", after: "" },
  { before: "(", middle1: "-", middle2: ") +", after: "" },
  { before: "(", middle1: "-", middle2: ") -", after: "" },
  { before: "(", middle1: "-", middle2: ") *", after: "" },
  { before: "(", middle1: "-", middle2: ") /", after: "" },
  { before: "(", middle1: "*", middle2: ") +", after: "" },
  { before: "(", middle1: "*", middle2: ") -", after: "" },
  { before: "(", middle1: "*", middle2: ") *", after: "" },
  { before: "(", middle1: "*", middle2: ") /", after: "" },
  { before: "(", middle1: "/", middle2: ") +", after: "" },
  { before: "(", middle1: "/", middle2: ") -", after: "" },
  { before: "(", middle1: "/", middle2: ") *", after: "" },
  { before: "(", middle1: "/", middle2: ") /", after: "" },
  { before: "", middle1: "+ (", middle2: "+", after: ")" },
  { before: "", middle1: "+ (", middle2: "-", after: ")" },
  { before: "", middle1: "+ (", middle2: "*", after: ")" },
  { before: "", middle1: "+ (", middle2: "/", after: ")" },
  { before: "", middle1: "- (", middle2: "+", after: ")" },
  { before: "", middle1: "- (", middle2: "-", after: ")" },
  { before: "", middle1: "- (", middle2: "*", after: ")" },
  { before: "", middle1: "- (", middle2: "/", after: ")" },
  { before: "", middle1: "* (", middle2: "+", after: ")" },
  { before: "", middle1: "* (", middle2: "-", after: ")" },
  { before: "", middle1: "* (", middle2: "*", after: ")" },
  { before: "", middle1: "* (", middle2: "/", after: ")" },
  { before: "", middle1: "/ (", middle2: "+", after: ")" },
  { before: "", middle1: "/ (", middle2: "-", after: ")" },
  { before: "", middle1: "/ (", middle2: "*", after: ")" },
  { before: "", middle1: "/ (", middle2: "/", after: ")" },
];

interface DiceExpressionProps {
  diceValues: string[];
  quantityExpressionsToShow?: number;
  showExpressions: boolean;
}

export const DiceExpression: React.FC<DiceExpressionProps> = ({
  diceValues,
  quantityExpressionsToShow = 5,
  showExpressions = false,
}) => {
  const [currentExpressionIndex, setCurrentExpressionIndex] = useState(0);
  const [currentIndexToShow, setCurrentIndexToShow] = useState(0);
  const [currentExpression, setCurrentExpression] = useState(expressions[0]);

  /** Muda a cada sorteio, para as pedras caírem de novo. */
  const [roll, setRoll] = useState(0);

  const showExpression = () => {
    if (currentIndexToShow < quantityExpressionsToShow) {
      setCurrentExpression(expressions[currentExpressionIndex]);
      const newExpressionIndex = Math.floor(Math.random() * expressions.length);
      const expressionIndex = newExpressionIndex > 0 ? newExpressionIndex : 1;
      setCurrentExpressionIndex(expressionIndex);
      setCurrentIndexToShow((prev) => prev + 1);
    } else {
      setCurrentExpression(expressions[0]);
    }
  };

  useEffect(() => {
    if (!showExpressions || currentIndexToShow > quantityExpressionsToShow)
      return;

    const interval = setInterval(() => {
      showExpression();
    }, 500);

    return () => clearInterval(interval);
  }, [currentIndexToShow, quantityExpressionsToShow, showExpressions]);

  useEffect(() => {
    setRoll((prev) => prev + 1);
    setCurrentIndexToShow(0);
    setCurrentExpressionIndex(Math.floor(Math.random() * expressions.length));
    showExpression();
  }, [diceValues]);

  const { before, middle1, middle2, after } = currentExpression;
  const die = (index: number) => (
    <Pedra
      key={`${index}-${roll}`}
      className="number-box"
      data-nova={diceValues[index] !== "" || undefined}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {diceValues[index]}
    </Pedra>
  );

  return (
    <div className="dados number-boxes">
      <div className="expression expression-before">{before}</div>
      {die(0)}
      <div className="expression expression-middle-1">{middle1}</div>
      {die(1)}
      <div className="expression expression-middle-2">{middle2}</div>
      {die(2)}
      <div className="expression expression-after">{after}</div>
    </div>
  );
};
