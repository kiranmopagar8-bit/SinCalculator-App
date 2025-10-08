import React, { useState, useEffect, useRef } from 'react'
import { evaluate } from 'mathjs'
import './index.css'

export default function App() {
  const [expr, setExpr] = useState('')         // expression being typed
  const [result, setResult] = useState('')     // last evaluation result
  const [lastAns, setLastAns] = useState('')   // history: last answer
  const inputRef = useRef(null)

  // Buttons layout (rows)
  const buttons = [
    ['C', '(', ')', 'DEL', '/'],
    ['7', '8', '9', '*', '%'],
    ['4', '5', '6', '-', '^'],
    ['1', '2', '3', '+', 'sqrt'],
    ['0', '.', 'ANS', '=', 'fact'],
    ['sin', 'cos', 'tan', 'ln', 'log10'],
    ['pi', 'e', 'exp', 'x^2', 'x^3']
  ]

  // helper: append token to expression
  const append = (token) => {
    // some tokens are functions and should include '('
    const fnTokens = { sin: 'sin(', cos: 'cos(', tan: 'tan(', ln: 'log(', log10: 'log10(', sqrt: 'sqrt(', exp: 'exp(' }
    if (token in fnTokens) setExpr(prev => prev + fnTokens[token])
    else if (token === 'pi') setExpr(prev => prev + 'pi')
    else if (token === 'e') setExpr(prev => prev + 'e')
    else if (token === 'x^2') setExpr(prev => prev + '^2')
    else if (token === 'x^3') setExpr(prev => prev + '^3')
    else if (token === 'fact') setExpr(prev => prev + '!')
    else if (token === 'ANS') setExpr(prev => prev + (lastAns !== '' ? lastAns : ''))
    else setExpr(prev => prev + token)
  }

  const clearAll = () => {
    setExpr('')
    setResult('')
  }

  const deleteLast = () => setExpr(prev => prev.slice(0, -1))

  const evaluateExpression = () => {
    if (!expr.trim()) return
    try {
      // Evaluate with mathjs. mathjs understands pi, e, sin, cos, tan, log, log10, sqrt, factorial (!), ^, %
      const value = evaluate(expr)
      setResult(String(value))
      setLastAns(String(value))
    } catch (err) {
      setResult('Error')
      console.error('Eval error:', err)
    }
  }

  // button click handler
  const handleClick = (val) => {
    if (val === 'C') clearAll()
    else if (val === 'DEL') deleteLast()
    else if (val === '=') evaluateExpression()
    else append(val)
    // focus to capture keyboard if user clicked
    inputRef.current?.focus()
  }

  // keyboard support
  useEffect(() => {
    const handleKey = (e) => {
      // allow digits, operators, parentheses, dot, caret, percent
      const allowed = '0123456789+-*/().%^'
      if (allowed.includes(e.key)) {
        e.preventDefault()
        setExpr(prev => prev + e.key)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        evaluateExpression()
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        deleteLast()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        clearAll()
      }
      // else ignore
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, ) // [expr] expr is fine here; we use functional updates inside handlers

  return (
    <div className="app">
      <div className="calculator" tabIndex="0" ref={inputRef}>
        <div className="display">
          <div className="expression">{expr || '0'}</div>
          <div className="result">{result !== '' ? result : ''}</div>
        </div>

        <div className="buttons">
          {buttons.flat().map((b, i) => (
            <button
              key={b + i}
              className={`btn ${b === '=' ? 'equals' : ''}`}
              onClick={() => handleClick(b)}
            >
              {b === 'fact' ? '!' : b}
            </button>
          ))}
        </div>

        <div className="footer">
          <small>Tip: use keyboard numbers/operators. Enter = evaluate, Backspace = delete</small>
        </div>
      </div>
    </div>
  )
}
