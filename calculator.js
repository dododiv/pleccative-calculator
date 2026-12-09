import { MultisignThree } from "./pleccative.js";

/*
    Calculator logic
*/

function operate(a,b,operator){
    console.log(`in operate. operator: ${operator}`);
    console.log(`in operate. a.mag: ${a.mag} a.sign: ${a.sign}`);
    console.log(`in operate. b.mag: ${b.mag} b.sign: ${b.sign}`)
    let result;
    
    switch (operator) {
        case "+":
            result = a.add(b);
            break;
        case "-":
            console.log(`in operate. case -`);
            result = a.add(new MultisignThree(b.mag,2));
            break;
        case "|":
            console.log(`in operate. case |`);
            result = a.add(new MultisignThree(b.mag,3));
            break;
        case "*":
            result = a.mul(b);
            break;
        case "/":
            result = a.mul(b.inverse());
            break;
        default:
            break;
    }
    console.log(`in operate. result.mag: ${result.mag} result.sign: ${result.sign}`)

    return result;
}

function isDigit(input) {
    return ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].includes(input);
}

function isOperator(input) {
    return ['+', '-', '|', '*', '/'].includes(input);
}

function isSign(input){
    return ['-', '|'].includes(input);
}

function stripLeadingZeros(numStr){
    // hack to remove leading zeros, e.g.
    // "00804" -> "804"
    return Number(numStr).toString();
}

function updateCalculation(input){
    /* 
        Updates the string later shown on calculator screen
        Returns new update "state" to be used for later inputs

        States: 
        - Init mode: ignore operator, remain in init,
        react to digit, switch to left
        - Result mode: after equal is pressed from right mode,
        evaluate calculation and store in left,
        overwrite left variable when another digit is pressed
        - Left mode: all new digits are added to left, if operator is added, 
        add operator to operator variable and switch to operator mode
        - Operator mode: when operator entered, update operator variable,
        remain in operator mode, 
        when digit is entered, add digit to right variable 
        and switch to right mode
        - Right mode: ignore all operator input,
        when digit is entered, add digit to right variable
        - leftDec, rightDec: left or right 
        - leadingSgn: sign state after init before left(Dec)Sgn
        - left(Deg)Sgn, right(Dec)Sgn: signed version of left and right

    */

    /*
        TO-DO:
            - make sure 0 cannot be leading digit
                - idea: automatically strip leading 0s from string
            - test more input combinations
            - add state for division by zero
            - how to refactor for legibility
                - first check input, or check mode? decision tree?
                - perhaps keep the switch mode statement BUT
                    - add input==='=' and input==='Clear' for every case
                    - this avoids the confusion of the current tree
            - LATER: add decimal point functionality
    */
    

    let newState = '';
    let {state, left, operator, right} = calculator;
    switch (state) {

        case 'init':
            if(isDigit(input)){
                left = input;
                newState = 'left';
            }   
            else if (isOperator(input)) {
                newState = 'left';
            } 
            else if(input==='=') {
                newState = 'left';
            }
            else if(input==='.') {
                left = '0' + input;
                newState = 'leftDec';
            }
            // handling signs
            else if(isSign(input)) {
                left = input;
                newState = 'initLeftSgn';
            }
            break;

        case 'initLeftSgn':
            if(isDigit(input)){
                left = left+input;
                newState = 'leftSgn';
            }   
            else if (isOperator(input)) {
                newState = 'initLeftSgn';
            } 
            else if(input==='=') {
                newState = 'initLeftSgn';
            }
            else if(input==='.') {
                left = left + '0' + input;
                newState = 'leftDecSgn';
            }
            // reassigning the sign
            else if(isSign(input)) {
                left = input;
                newState = 'initLeftSgn';
            }            

        case 'result':
            if(isDigit(input)){
                newState = 'result';
            }
            else if(isOperator(input)){
                operator = input;
                newState = 'operator';
            }
            else if(input==='=') {
                newState = 'result';
            }
            else if(input==='.') {
                left = '0' + input;
                newState = 'leftDec';
            }
            break;


        case 'resultDec':
            if(isDigit(input)){
                newState = 'resultDec';
            }
            else if(isOperator(input)){
                operator = input;
                newState = 'operator';
            }
            else if(input==='=') {
                newState = 'result';
            }
            else if(input==='.') {
                newState = 'resultDec';
            }

            break;

        case 'left':
            if(isDigit(input)){
                left = stripLeadingZeros(left + input);
                newState = 'left';
            }   
            else if (isOperator(input)) {
                operator = input;
                newState = 'operator';
            } 
            else if(input==='=') {
                newState = 'left';
            }
            else if(input==='.'){
                left = left + input;
                newState = 'leftDec';
            }

            break;

        case 'leftDec':
            if(isDigit(input)){
                left = left + input;
                newState = 'leftDec';
            }   
            else if (isOperator(input)) {
                operator = input;
                newState = 'operator';
            } 
            else if(input==='=') {
                newState = 'leftDec';
            }
            else if(input==='.'){
                newState = 'leftDec';
            }

            break;            

        case 'operator':
            if(isDigit(input)){
                right = input;
                newState = 'right';
            }   
            else if (isOperator(input)) {
                operator = input;
                newState = 'operator';
            }
            else if(input==='=') {
                newState = 'operator';
            }
            else if(input==='.') {
                right = '0' + input;
                newState = 'rightDec';
            }
            break;

        case 'right':
            if(isDigit(input)){
                right = stripLeadingZeros(right + input);
                newState = 'right';
            }   
            else if (isOperator(input)) {
                newState = 'right';
            } 
            else if(input==='=') {
                ({state, left, operator, right} = calculatorEquals());
                newState = state;
            }
            else if(input==='.') {
                right = right + input;
                newState = 'rightDec';
            }
            break;

        case 'rightDec':
            if(isDigit(input)){
                right = right + input;
                newState = 'rightDec';
            }   
            else if (isOperator(input)) {
                newState = 'right';
            } 
            else if(input==='=') {
                ({state, left, operator, right} = calculatorEquals());
                newState = state;
            }
            else if(input==='.') {
                newState = 'rightDec';
            }
            break;


        default:
            console.log('invalid mode/debug!');
            break;

    }

    return {state: newState, left, operator, right};
}

function isModified(newCalculator,oldCalculator){
    let isModifiedFlag = false;
    for(const [key, value] of Object.entries(newCalculator)){
        if(value !== oldCalculator[key]){
            isModifiedFlag = true;
        }
    }
    return isModifiedFlag;
}

/*
    String to MultisignThree conversion
*/

function stringToCalculation(str){
    // Look for operator starting from the right
    console.log(`in stringToCalculation str:${str}`);
    const operatorChars = ['+','-','|','*','/'];
    const indexList = operatorChars.map(char => str.lastIndexOf(char));
    const operatorInd = Math.max(...indexList);
    const operator = str[operatorInd];
    // Right number
    const rightNum = new MultisignThree(Number(str.slice(operatorInd+1)),1);
    console.log(`in stringToCalculation. rightNum.mag: ${rightNum.mag} rightNum.sign: ${rightNum.sign}`);
    // Left number 
    let leftStr = str.slice(0,operatorInd);
    let leftNum;
    if (!['-','|'].includes(leftStr[0])){
        leftNum = new MultisignThree(Number(leftStr),1);
    } else {
        const leftMag = Number(str.slice(1,operatorInd));
        switch (leftStr[0]) {
            case '-':
                leftNum = new MultisignThree(leftMag,2);
                break;
            case '|':
                leftNum = new MultisignThree(leftMag,3);
                break;
            default:
                console.log('String to MultisignThree conversion failed');
                break;
        }
    }
    console.log(`in stringToCalculation. leftNum.mag: ${leftNum.mag} leftNum.sign: ${leftNum.sign}`);
    return {a: leftNum, b: rightNum, op: operator};
}

function resultToStr(num){
    let resultStr;
    console.log(`in resultToStr`);
    console.log(`magnitude ${num.mag}`);
    console.log(`sign ${num.sign}`);
    switch (num.sign){
        case 0:
            resultStr = '0';
            break;
        case 1:
            resultStr = String(num.mag);
            break;
        case 2:
            resultStr = "-"+String(num.mag);
            break;
        case 3:
            resultStr = "|"+String(num.mag);
            break;
        default:
            console.log('result to string conversion failed');
            break;
    }
    console.log(`result str ${resultStr}`);
    return resultStr;
}

function strToMultisignThree(str){
    let num;
    if (!['-','|'].includes(str[0])){
            num = new MultisignThree(Number(str),'1');
    } 
    else {
        let mag = Number(str.slice(1));
        switch (str[0]) {
            case '-':
                num = new MultisignThree(mag,'2');
                break;
            case '|':
                num = new MultisignThree(mag, '3');
                break;
            default:
                break;
        }
    }    
    return num
}

function multisignThreeToStr(num){
    let str = String(num.mag);
    switch (num.sign) {
        case 2:
            str = '-'+str;
            break;
        case 3:
            str = '|'+str;
        default:
            break;
    }
    return str;
}

/*
    Special operations
*/

function calculatorEquals() {
    let {state, left, operator, right} = calculator;
    let {a, b, op} = {...stringToCalculation(left+operator+right)};
    if (op === '/' && b.mag === 0) {
        alert('div by zero!');
        clearCalculation();
        state = 'init';
    }
    else {
        console.log('doing calculation');
        left = resultToStr(operate(a, b, op));
        operator = '';
        right = '';
        if(Number.isInteger(strToMultisignThree(left).mag)){
            state = 'result';
        } else {
            state = 'resultDec';
        }
    }
    console.log('calculatorEquals log:')
    console.log({state, left, operator, right});
    return {state, left, operator, right};
}

function clearCalculation(){
    calculator.state = 'init';
    calculator.left = '';
    calculator.operator = '';
    calculator.right = '';
}

function undo(){
    if (calculatorLog.length>1){
        calculatorLog = calculatorLog.slice(0,-1);
        calculator = {...calculatorLog.at(-1)};
    }
}

/*
    Visual display
*/

function updateDisplay(){
    console.log(`in updateDisplay()`)
    let truncDec = 4;
    if (calculator.state==='resultDec'){
        // extract number from signed result
        let num = strToMultisignThree(calculator.left);
        let magTrunc = Number(num.mag.toPrecision(truncDec)) // limit to significant digits and removing trailing zeros
        calculator.left = multisignThreeToStr(new MultisignThree(magTrunc,Number(num.sign)));
        
    }
    console.log(`in updateDisplay(), calculator.left:${calculator.left}`);
    return display.innerText = calculator.left +
    calculator.operator +
    calculator.right;
}

/*
    Initial state
*/

let calculator = {
    state : 'init',
    left : '',
    operator : '',
    right : '',
};

let calculatorLog = [calculator];

const display = document.querySelector('#display p');
const buttonsDigit = document.getElementById('digits');
const buttonsOperator = document.getElementById('operators');

const buttons = document.querySelectorAll('#button-container button:not(#button-undo):not(#button-clear)');
const buttonUndo = document.querySelector('#button-undo');
const buttonClear = document.querySelector('#button-clear');

for (const button of buttons){
    button.addEventListener('click', () => {
        let newCalculator = {...updateCalculation(button.innerText)}
        if(isModified(newCalculator,calculator)){
            // This handles leading zeros
            // The update function just strips them
            // Perform no state update so that undo() only
            // undoes the steps before the spurious zeros
            calculator = newCalculator;
            calculatorLog.push({...calculator});
        }
        updateDisplay();
    });
}

buttonUndo.addEventListener('click', () => {
    undo(); // walks back one step in calculatorLog
    updateDisplay();
});

buttonClear.addEventListener('click', () => {
    clearCalculation();
    calculatorLog.push({...calculator});
    updateDisplay();
});