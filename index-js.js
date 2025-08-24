import {
  createWalletClient,
  custom,
  createPublicClient,
  parseEther,
  defineChain,
  formatEther,
} from "https://esm.sh/viem";

import { contractAddress, coffeeAbi } from "./constants-js.js";

const connectButton = document.getElementById("connectButton");
const fundButton = document.getElementById("fundButton");
const ethAmountInput = document.getElementById("ethAmount");
const balanceButton = document.getElementById("balanceButton");
const withdrawButton = document.getElementById("withdrawButton");
const getBalanceButton = document.getElementById("getBalance");
const TheAddressInput = document.getElementById("TheAddressInput");

let walletClient;
let publicClient;

async function connect() {
  if (typeof window.ethereum != "undefined") {
    walletClient = createWalletClient({
      transport: custom(window.ethereum),
    });
    await walletClient.requestAddresses();
    connectButton.innerHTML = "Connected!";
  } else {
    connectButton.innerHTML = "Please install MetaMask";
  }
}

async function fund() {
  const ethAmount = ethAmountInput.value;
  console.log(`Funding with ${ethAmount}...`);

  if (typeof window.ethereum != "undefined") {
    walletClient = createWalletClient({
      transport: custom(window.ethereum),
    });

    const [connectedAccount] = await walletClient.requestAddresses();
    const currentChain = await getCurrentChain(walletClient);

    publicClient = createPublicClient({ transport: custom(window.ethereum) });

    console.log(parseEther(ethAmount));

    // Here we simulate calling the contract

    const { request } = await publicClient.simulateContract({
      address: contractAddress,
      abi: coffeeAbi,
      functionName: "fund",
      account: connectedAccount,
      chain: currentChain,
      value: parseEther(ethAmount),
    });
    // Here we actually call the contract
    // This is the txn hash
    const hash = await walletClient.writeContract(request); // We call writeContract on the wallet client
    console.log(hash);
  } else {
    connectButton.innerHTML = "Please install MetaMask";
  }
}

async function withdraw() {
  console.log(`Withdrawing...`);

  if (typeof window.ethereum !== "undefined") {
    try {
      walletClient = createWalletClient({
        transport: custom(window.ethereum),
      });
      publicClient = createPublicClient({
        transport: custom(window.ethereum),
      });
      const [account] = await walletClient.requestAddresses();
      const currentChain = await getCurrentChain(walletClient);

      console.log("Processing transaction...");
      const { request } = await publicClient.simulateContract({
        account,
        address: contractAddress,
        abi,
        functionName: "withdraw",
        chain: currentChain,
      });
      const hash = await walletClient.writeContract(request);
      console.log("Transaction processed: ", hash);
    } catch (error) {
      console.log(error);
    }
  } else {
    withdrawButton.innerHTML = "Please install MetaMask";
  }
}

async function getCurrentChain(client) {
  const chainId = await client.getChainId();
  const currentChain = defineChain({
    id: chainId,
    name: "Custom Chain",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
    rpcUrls: {
      default: {
        http: ["http://localhost:8545"],
      },
    },
  });
  return currentChain;
}

async function getbalance() {
  if (typeof window.ethereum != "undefined") {
    publicClient = createPublicClient({
      transport: custom(window.ethereum),
    });
    const balance = await publicClient.getbalance({
      address: contractAddress,
    });
    // does the opposite of parseEther, goes from wei to Eth
    console.log(formatEther(balance));
  }
}

// async function getBalanceFromAddress() {
//   console.log(`getBalanceFromAddress...`);
//   const address = TheAddressInput.value;

//   if (typeof window.ethereum !== "undefined") {
//     try {
//       walletClient = createWalletClient({
//         transport: custom(window.ethereum),
//       });
//       publicClient = createPublicClient({
//         transport: custom(window.ethereum),
//       });
//       const [account] = await walletClient.requestAddresses();
//       const currentChain = await getCurrentChain(walletClient);

//       console.log("Processing transaction...");
//       const { request } = await publicClient.simulateContract({
//         account,
//         address: contractAddress,
//         abi,
//         functionName: "getAddressToAmountFunded",
//         chain: currentChain,
//         value: address,
//       });
//       const hash = await walletClient.writeContract(request);
//       console.log("Transaction processed: ", hash);
//     } catch (error) {
//       console.log(error);
//     }
//   } else {
//     withdrawButton.innerHTML = "Please install MetaMask";
//   }
// }

async function getBalanceFromAddress() {
  console.log(`getBalanceFromAddress...`);
  const address = TheAddressInput.value;

  if (typeof window.ethereum !== "undefined") {
    try {
      publicClient = createPublicClient({
        transport: custom(window.ethereum),
      });

      // Read-only call
      const amountFunded = await publicClient.readContract({
        address: contractAddress,
        abi: coffeeAbi,
        functionName: "getAddressToAmountFunded",
        args: [address],
      });

      console.log("Amount funded by address:", formatEther(amountFunded));
    } catch (error) {
      console.log(error);
    }
  } else {
    withdrawButton.innerHTML = "Please install MetaMask";
  }
}

connectButton.onclick = connect;
fundButton.onclick = fund;
balanceButton.onclick = getbalance;
withdrawButton.onclick = withdraw;
getBalanceButton.onclick = getBalanceFromAddress;
