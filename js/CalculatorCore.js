class CalculatorCore {
    constructor() {
        this.defaultOp = '+';
    }

    setDefaultOp(op) {
        this.defaultOp = op;
    }

    parseNumber(str) {
        let cleaned = str.replace(/^[R$€£\s]+/i, '');
        
        let isPercentage = false;
        if (cleaned.endsWith('%')) {
            isPercentage = true;
            cleaned = cleaned.slice(0, -1);
        }

        if (cleaned.includes('.') && cleaned.includes(',')) {
            cleaned = cleaned.replace(/\./g, '').replace(',', '.');
        } else if (cleaned.includes(',')) {
            cleaned = cleaned.replace(',', '.');
        }

        if (!cleaned) return null;
        
        const val = Number(cleaned);
        return isNaN(val) ? null : { value: val, isPercentage };
    }

    isOperator(str) {
        return ['+', '-', '*', '/', 'x', '÷'].includes(str);
    }

    normalizeOperator(str) {
        if (str === 'x' || str === 'X') return '*';
        if (str === '÷') return '/';
        return str;
    }

    calculate(text) {
        const tokens = text.trim().split(/\s+/);
        const validTokens = [];

        for (let token of tokens) {
            if (!token) continue;
            if (this.isOperator(token)) {
                validTokens.push(this.normalizeOperator(token));
            } else {
                const parsed = this.parseNumber(token);
                if (parsed !== null) {
                    validTokens.push(parsed);
                }
            }
        }

        const evalArr = [];
        const userArr = [];

        const applyPercentage = (value) => {
            const op = evalArr[evalArr.length - 1];
            if (op === '+' || op === '-') {
                evalArr.pop();
                evalArr.unshift('(');
                evalArr.push(')');
                evalArr.push('*', op === '+' ? `(1 + ${value}/100)` : `(1 - ${value}/100)`);
            } else if (op === '*' || op === '/') {
                evalArr.push(`(${value}/100)`);
            }
        };

        for (let i = 0; i < validTokens.length; i++) {
            const token = validTokens[i];
            const isNum = typeof token === 'object' && token !== null;
            const isOp = !isNum;

            if (evalArr.length === 0) {
                if (isOp) {
                    evalArr.push(0);
                    userArr.push(0);
                }
                
                if (isNum && token.isPercentage) {
                    evalArr.push(`(${token.value}/100)`);
                    userArr.push(`${token.value}%`);
                } else {
                    evalArr.push(isNum ? token.value : token);
                    userArr.push(isNum ? token.value : token);
                }
            } else {
                const lastEval = evalArr[evalArr.length - 1];
                const lastIsOp = typeof lastEval === 'string' && ['+', '-', '*', '/'].includes(lastEval);
                const lastIsValue = !lastIsOp;

                if (lastIsValue && isNum) {
                    const prevToken = validTokens[i - 1];
                    const prevWasPercentage = prevToken && typeof prevToken === 'object' && prevToken.isPercentage;
                    const implicitOp = prevWasPercentage ? '*' : this.defaultOp;

                    evalArr.push(implicitOp);
                    userArr.push(implicitOp);
                    
                    if (token.isPercentage) {
                        applyPercentage(token.value);
                        userArr.push(`${token.value}%`);
                    } else {
                        evalArr.push(token.value);
                        userArr.push(token.value);
                    }
                } else if (lastIsOp && isOp) {
                    evalArr[evalArr.length - 1] = token;
                    userArr[userArr.length - 1] = token;
                } else if (lastIsOp && isNum) {
                    if (token.isPercentage) {
                        applyPercentage(token.value);
                        userArr.push(`${token.value}%`);
                    } else {
                        evalArr.push(token.value);
                        userArr.push(token.value);
                    }
                } else {
                    evalArr.push(token);
                    userArr.push(token);
                }
            }
        }

        if (evalArr.length > 0) {
            const lastEval = evalArr[evalArr.length - 1];
            if (typeof lastEval === 'string' && ['+', '-', '*', '/'].includes(lastEval)) {
                evalArr.pop();
                userArr.pop();
            }
        }

        let result = 0;
        let exprString = '';
        let userExprString = '';

        if (evalArr.length > 0) {
            exprString = evalArr.join(' ');
            userExprString = userArr.join(' ');
            try {
                result = new Function('"use strict"; return (' + exprString + ')')();
            } catch (e) {
                result = 'Erro';
            }
        }

        let formattedResult = result;
        if (typeof result === 'number') {
            if (!isFinite(result)) {
                formattedResult = 'Infinito';
            } else {
                result = Math.round(result * 100000000) / 100000000;
                formattedResult = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 6 }).format(result);
            }
        } else {
            formattedResult = result || 0;
        }

        return {
            result: formattedResult,
            rawResult: result,
            expression: userExprString.replace(/\*/g, '×').replace(/\//g, '÷')
        };
    }
}

// Expose globally
window.CalculatorCore = CalculatorCore;
