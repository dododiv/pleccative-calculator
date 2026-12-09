import { MultisignThree, minusOne, plecOne } from "./pleccative.js";

/*
    Calculator logic
*/


function operate(a,b,operator){


    let result;

    if (operator.length===1) {
        switch (operator) {
            case "+":
                result = a.add(b);
                break;
            case "-":
                result = a.add(minusOne.mul(b));
                break;
            case "|":
                result = a.add(plecOne.mul(b));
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
        return result
    } 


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
        - initLeftSgn: sign state after init before left(Dec)Sgn
        - left(Deg)Sgn: signed version of left; no equivalent for right state. sgn is stored in calculator.operator
        - sign: state triggered from operator via | or -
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
    

    let {state, left, operator, right} = calculator;
    switch (state) {

        case 'init':
            if(isDigit(input)){
                left = input;
                state = 'left';
            }   
            else if(input==='.') {
                left = '0' + input;
                state = 'leftDec';
            }
            // handling signs
            else if(isSign(input)) {
                left = input;
                state = 'initLeftSgn';
            }
            break;

        case 'initLeftSgn':
            if(isDigit(input)){
                left = left+input;
                state = 'leftSgn';
            }   
            else if(input==='.') {
                left = left + '0' + input;
                state = 'leftDecSgn';
            }
            // reassigning the sign
            else if(isSign(input)) {
                left = input;
                state = 'initLeftSgn';
            }       
            break;

        case 'leftSgn':
            if(isDigit(input)){
                left = left+input;
                state = 'leftSgn';
            }   
            else if (isOperator(input)) {
                operator = input;
                state = 'operator';
            } 
            else if(input==='.'){
                left = left + input;
                state = 'leftDecSgn';
            }
            break;

        case 'leftDecSgn':
            if(isDigit(input)){
                left = left+input;
                state = 'leftDecSgn';
            }   
            else if (isOperator(input)) {
                operator = input;
                state = 'operator';
            } 
            break;

        case 'result':
            if(isDigit(input)){
                state = 'result';
            }
            else if(isOperator(input)){
                operator = input;
                state = 'operator';
            }
            else if(input==='=') {
                state = 'result';
            }
            else if(input==='.') {
                left = '0' + input;
                state = 'leftDec';
            }
            break;


        case 'resultDec':
            if(isDigit(input)){
                state = 'resultDec';
            }
            else if(isOperator(input)){
                operator = input;
                state = 'operator';
            }
            else if(input==='=') {
                state = 'result';
            }
            else if(input==='.') {
                state = 'resultDec';
            }

            break;

        case 'left':
            if(isDigit(input)){
                left = stripLeadingZeros(left + input);
                state = 'left';
            }   
            else if (isOperator(input)) {
                operator = input;
                state = 'operator';
            } 
            else if(input==='.'){
                left = left + input;
                state = 'leftDec';
            }

            break;

        case 'leftDec':
            if(isDigit(input)){
                left = left + input;
                state = 'leftDec';
            }   
            else if (isOperator(input)) {
                operator = input;
                state = 'operator';
            } 


            break;            

        case 'operator':
            if(isDigit(input)){
                right = input;
                state = 'right';
            }   
            else if (isOperator(input)&&(!isSign(input))) {
                operator = input;
                state = 'operator';
            }
            else if (isSign(input)) {
                operator = operator+input;
                state = 'sign';
            }
            else if(input==='.') {
                right = '0' + input;
                state = 'rightDec';
            }
            break;

        case 'sign':
            if(isDigit(input)){
                right = input;
                state = 'right';
            }
            else if (isSign(input)){
                // operator variable now also stores sign
                // this case is handled separately in operate()
                operator = operator[0] + input;
                state = 'sign';
            }
            else if(input==='.'){
                right = '0' + input;
                state = 'rightDec';
            }
            break;   

        case 'right':
            if(isDigit(input)){
                right = stripLeadingZeros(right + input);
                state = 'right';
            }   
            else if(input==='=') {
                ({state, left, operator, right} = calculatorEquals());
                state = state;
            }
            else if(input==='.') {
                right = right + input;
                state = 'rightDec';
            }
            break;

        case 'rightDec':
            if(isDigit(input)){
                right = right + input;
                state = 'rightDec';
            }   
            else if (isOperator(input)) {
                state = 'right';
            } 
            else if(input==='=') {
                ({state, left, operator, right} = calculatorEquals());
                state = state;
            }
            break;



        default:
            break;

    }

    return {state: state, left, operator, right};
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

function stringToCalculation(leftStr,operatorStr,rightStr){
   
    let a;
    let b;
    let op;

    a = strToMultisignThree(leftStr);

    let sign;
    b = strToMultisignThree(rightStr);
    if (operatorStr.length===2){
        sign = operatorStr[1];
        operatorStr = operatorStr[0];
        if (sign==='-'){
            b.sign = 2;
        } 
        else if (sign==='|'){
            b.sign = 3;
        }
    } else if (operatorStr.length>2) {
    }
    op = operatorStr;


    // Look for operator starting from the right
     return {a, b, op};
}

function resultToStr(num){
    let resultStr;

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
            break;
    }
    return resultStr;
}

function strToMultisignThree(str){
    let num;
    if (!['-','|'].includes(str[0])){
            num = new MultisignThree(Number(str),1);
    } 
    else {
        let mag = Number(str.slice(1));
        switch (str[0]) {
            case '-':
                num = new MultisignThree(mag,2);
                break;
            case '|':
                num = new MultisignThree(mag, 3);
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
    // parse the string on the display and turn it into multisignthree numbers
    let {a, b, op} = {...stringToCalculation(left,operator,right)};
    if (op === '/' && b.mag === 0) {
        alert('div by zero!');
        clearCalculation();
        state = 'init';
    }
    else {
        left = resultToStr(operate(a, b, op));
        operator = '';
        right = '';
        if(Number.isInteger(strToMultisignThree(left).mag)){
            state = 'result';
        } else {
            state = 'resultDec';
        }
    }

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
    let truncDec = 4;
    if (calculator.state==='resultDec'){
        // extract number from signed result
        let num = strToMultisignThree(calculator.left);
        let magTrunc = Number(num.mag.toPrecision(truncDec)) // limit to significant digits and removing trailing zeros
        calculator.left = multisignThreeToStr(new MultisignThree(magTrunc,Number(num.sign)));
        
    }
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