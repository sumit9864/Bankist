'use strict';

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// BANKIST APP

// Data
const account1 = {
  owner: 'Jonas Schmedtmann',
  movements: [200, 450, -400, 3000, -650, -130, 70, 1300],
  interestRate: 1.2, // %
  pin: 1111,
  type : "premium",
};

const account2 = {
  owner: 'Jessica Davis',
  movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
  interestRate: 1.5,
  pin: 2222,
  type : "standard",
};

const account3 = {
  owner: 'Steven Thomas Williams',
  movements: [200, -200, 340, -300, -20, 50, 400, -460],
  interestRate: 0.7,
  pin: 3333,
  type : "premium",
};

const account4 = {
  owner: 'Sarah Smith',
  movements: [430, 1000, 700, 50, 90],
  interestRate: 1,
  pin: 4444,
  type : "basic",
};

const accounts = [account1, account2, account3, account4];

// Elements
const labelWelcome = document.querySelector('.welcome');
const labelDate = document.querySelector('.date');
const labelBalance = document.querySelector('.balance__value');
const labelSumIn = document.querySelector('.summary__value--in');
const labelSumOut = document.querySelector('.summary__value--out');
const labelSumInterest = document.querySelector('.summary__value--interest');
const labelTimer = document.querySelector('.timer');

const containerApp = document.querySelector('.app');
const containerMovements = document.querySelector('.movements');

const btnLogin = document.querySelector('.login__btn');
const btnTransfer = document.querySelector('.form__btn--transfer');
const btnLoan = document.querySelector('.form__btn--loan');
const btnClose = document.querySelector('.form__btn--close');
const btnSort = document.querySelector('.btn--sort');

const inputLoginUsername = document.querySelector('.login__input--user');
const inputLoginPin = document.querySelector('.login__input--pin');
const inputTransferTo = document.querySelector('.form__input--to');
const inputTransferAmount = document.querySelector('.form__input--amount');
const inputLoanAmount = document.querySelector('.form__input--loan-amount');
const inputCloseUsername = document.querySelector('.form__input--user');
const inputClosePin = document.querySelector('.form__input--pin');

const displayMovements = function(movements, sort=false){
  containerMovements.innerHTML = "";

  const movs = sort ? movements.slice().sort((a,b) => a-b) : movements;

  movs.forEach(function (mov, i){
    const type = mov > 0 ? "deposit" : "withdrawal";

    const html = `
      <div class="movements__row">
          <div class="movements__type movements__type--${type}">${i+1} ${type}</div>
          <div class="movements__value">${mov}</div>
        </div>
    `;

    containerMovements.insertAdjacentHTML("afterbegin",html);
  });
};
// displayMovements(account1.movements);


const calcDisplayBalance = function(acc){
  acc.balance = acc.movements.reduce((acc, mov) => acc + mov, 0);
  labelBalance.textContent = `${acc.balance} €`;
};
// calcDisplayBalance(account1.movements);


const calcDisplaySummary = function(acc){
  const incomes = acc.movements
    .filter(mov => mov>0)
    .reduce((acc, mov) => acc + mov, 0);
  labelSumIn.textContent = `${incomes}€`;

  const out = acc.movements
    .filter(mov => mov<0)
    .reduce((acc, mov) => acc + mov, 0);
  labelSumOut.textContent = `${Math.abs(out)}€`;

  const interest = acc.movements
    .filter(mov => mov>0)
    .map(deposit => (deposit*acc.interestRate)/100)
    .filter((int, i, arr) =>{
      // console.log(arr);
      return int >= 1;
    })
    .reduce((acc, int) => acc+int, 0);
  labelSumInterest.textContent = `${interest}€`;
};
// calcDisplaySummary(account1.movements);



///////////////////////////////////

// The map Method
// const eurToUsd = 1.1;

// const movementsUSD = movements.map(function (mov) {
//   return mov * eurToUsd;
// });

// const movementsUSD = movements.map(mov => mov * eurToUsd);

// console.log(movements);
// console.log(movementsUSD);

// const movementsUSDfor = [];
// for (const mov of movements) movementsUSDfor.push(mov * eurToUsd);
// console.log(movementsUSDfor);

// const movementsDescriptions = movements.map(
//   (mov, i) =>
//     `Movement ${i + 1}: You ${mov > 0 ? 'deposited' : 'withdrew'} ${Math.abs(
//       mov
//     )}`
// );
// console.log(movementsDescriptions);


////
// function createUsernames(accs){
//   accs.forEach(function (acc){
//     acc.username = acc.owner
//     .toLowerCase()
//     .split(" ")
//     .map(name => name[0])
//     .join(" ");
//   });
// };

function createUsernames(accs){
  for(const acc of accs){
    acc.username = acc.owner
    .toLowerCase()
    .split(" ")
    .map(name => name[0])
    .join("");
  }
};

createUsernames(accounts);
// console.log(accounts);

const updateUI = function(acc){
  //Display movements
    displayMovements(acc.movements);

    //Display balance
    calcDisplayBalance(acc);

    //Display summary
    calcDisplaySummary(acc);
}


let currentAccount;

btnLogin.addEventListener('click', function(e){
  e.preventDefault();

  currentAccount = accounts.find(
    acc => acc.username === inputLoginUsername.value
  );
  // console.log(currentAccount);

  if(currentAccount?.pin === Number(inputLoginPin.value)){
    //Display UI
    labelWelcome.textContent = `Welcome back, ${
      currentAccount.owner.split(' ')[0]
    }`;
    containerApp.style.opacity = 1;

    // Clear input fields
    inputLoginUsername.value = inputLoginPin.value = "";
    inputLoginPin.blur();

    updateUI(currentAccount);
    
  }

});

btnTransfer.addEventListener("click", function(e){
  e.preventDefault();
  const amount = Number(inputTransferAmount.value);
  const receiverAcc = accounts.find(
    acc => acc.username === inputTransferTo.value
  );
  inputTransferAmount.value = inputTransferTo.value = "";

  if(
    amount > 0 && 
    receiverAcc &&
    currentAccount.balance >= amount &&
    receiverAcc?.username !== currentAccount.username
  ){
    currentAccount.movements.push(-amount);
    receiverAcc.movements.push(amount);

    updateUI(currentAccount);
  }
});


btnLoan.addEventListener("click", function(e){
  e.preventDefault();

  const amount = Number(inputLoanAmount.value);

  if(amount > 0 && currentAccount.movements.some(mov => mov >= amount * 0.1)){
    currentAccount.movements.push(amount);

    updateUI(currentAccount);
  }
  inputLoanAmount.value = "";
});

btnClose.addEventListener("click", function(e){
  e.preventDefault();

  if(
    inputCloseUsername.value === currentAccount.username &&
    Number(inputClosePin.value) === currentAccount.pin
  ){
    const index = accounts.findIndex(
      acc=> acc.username === currentAccount.username
    );
    accounts.splice(index,1);

    containerApp.style.opacity = 0;
  }

  inputCloseUsername.value = inputClosePin.value = "";
});


let sorted = false;
btnSort.addEventListener("click", function(e){
  e.preventDefault();
  displayMovements(currentAccount.movements, !sorted);
  sorted = !sorted;
});


/////////////////////////////////////////////////
/////////////////////////////////////////////////
// LECTURES

// const currencies = new Map([
//   ['USD', 'United States dollar'],
//   ['EUR', 'Euro'],
//   ['GBP', 'Pound sterling'],
// ]);

const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];

/////////////////////////////////////////////////

// const deposits = movements.filter(function(mov, i, arr){
//   return mov > 0;
// });
// console.log(movements);
// console.log(deposits);

////
// const deposit = [];
// for(const mov of movements) if(mov > 0) depositsFor.push(mov);
// console.log(deposit);

// const withdrawls = movements.filter(mov => mov < 0);
// console.log(withdrawls);

// const eurToUSD = 1.1;
// console.log(movements);

//Pipeline
// const totalDepositsUSD = movements
  // .filter(mov => mov>0)
  // .map((mov, i, arr) => {
  //   return mov * eurToUSD;
  // })
  // .reduce((acc, mov) => acc + mov, 0);
// console.log(totalDepositsUSD);



// const firstWithdrawl = movements.find(mov => mov<0);
// console.log(movements);
// console.log(firstWithdrawl);

// console.log(accounts);

// const account = accounts.find(acc => acc.owner === "Jessica Davis");
// console.log(account);

// console.log(movements);
// const lastWithdrawl = movements.findLast(mov => mov < 0);
// console.log(lastWithdrawl);

// const latestLargeMovementIndex = movements.findLastIndex(
//   mov => Math.abs(mov) > 1000
// );

// console.log(latestLargeMovementIndex);
// console.log(
//   `Your latest large movement was ${
//     movements.length - latestLargeMovementIndex
//   } movements ago`
// );





// console.log(movements);
// console.log(movements.includes(-130));

// console.log(movements.some(mov => mov === -130));

// const anyDeposits = movements.some(mov => mov > 0);
// console.log(anyDeposits);

// console.log(movements.every(mov => mov > 0));
// console.log(account4.movements.every(mov => mov > 0));

// const deposit = mov => mov > 0;
// console.log(movements.some(deposit));
// console.log(movements.every(deposit));
// console.log(movements.filter(deposit));



// const arr = [[1,2,3], [4,5,6], 7,8];
// console.log(arr.flat());

// const arrDeep = [[[1,2],3], [4,[5,6]], 7, 8];
// console.log(arrDeep.flat(2));

// const overallBalance = accounts
//   .map(acc => acc.movements)
//   .flat()
//   .reduce((acc, mov) => acc + mov, 0);
// console.log(overallBalance);

// const overallBalance2 = accounts
//   .flatMap(acc => acc.movements)
//   .reduce((acc, mov) => acc + mov, 0);
// console.log(overallBalance);


// // Strings
// const owners = ["Jonas", "Zach", "Adam", "Martha"];
// console.log(owners.sort());
// console.log(owners);

// //Numbers
// console.log(movements);

// movements.sort((a,b) => a-b);
// console.log(movements);


// console.log(movements);

// const groupedMovements = Object.groupBy(movements, 
//   movement => movement > 0 ? "deposits" : "withdrawls"
// );

// console.log(groupedMovements);

// const groupedByActivity = Object.groupBy(accounts, account => {
//   const movementCount = account.movements.length;

//   if(movementCount >= 8) return "very active";
//   if(movementCount >= 4) return "active";
//   if(movementCount >= 1) return "moderate";
//   return "inactive";
// });
// console.log(groupedByActivity);


// // const groupedAccounts = Object.groupBy(accounts, account => account.type);
// const groupedAcconuts = Object.groupBy(accounts, ({type}) => type);
// console.log(groupedAccounts);



const arr = [1,2,3,4,5,6,7];
console.log(new Array(1,2,3,4,5,6,7));

const x = new Array(7);
console.log(x);

x.fill(1,3,4);
x.fill(1);
console.log(x);

arr.fill(23, 2, 6);
console.log(arr);

const y = Array.from({length: 7}, () => 1);
console.log(y);

const z = Array.from({length:7}, (_, i) => i+1);
console.log(z);

labelBalance.addEventListener("click", function(){
  const movementsUI = Array.from(
    document.querySelectorAll(".movements__value"),
    el => Number(el.textContent.replace("€", ""))
  );
  console.log(movementsUI);
});