import { useState } from "react";

export function useCounter(initialValue) {
  const [count, setCount] = useState(initialValue);

  function increment() {
    setCount(count + 1);
  }

  function zero() {
    setCount(0);
  }

  function decrement() {
    setCount(count - 1);
  }

  return { count, increment, decrement, zero };
}
