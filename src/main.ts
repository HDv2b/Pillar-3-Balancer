import distributeAmount from "./calculate.ts";

class App {
  #el: {
    root: HTMLElement;
    form: HTMLFormElement;
    inputs: HTMLElement;
    deposit: HTMLInputElement;
    chartData: HTMLElement;
    results: HTMLElement;
  };

  #templates: {
    inputTemplate: HTMLTemplateElement;
    chartDataColumn: HTMLTemplateElement;
  };

  MAX_ACCOUNTS = 5;
  MIN_ACCOUNTS = 1;

  #accountsCount = 0;

  constructor(el: HTMLElement) {
    this.#el = {
      root: el,
      form: el.querySelector("form")!,
      inputs: el.querySelector("#inputs")!,
      deposit: el.querySelector("#deposit-amount")!,
      chartData: el.querySelector("#chart-data")!,
      results: el.querySelector("#results")!,
    };

    this.#templates = {
      inputTemplate: document.querySelector<HTMLTemplateElement>("#input-row-template")!,
      chartDataColumn: document.querySelector<HTMLTemplateElement>("#chart-data-column")!,
    };
    const { accountValues, depositAmount } = this.#getUrl();

    if (accountValues.length > 0) {
      accountValues.forEach((value) => {
        this.addAccount(value);
      });
    } else {
      this.addAccount();
    }

    if (depositAmount > 0) {
      this.#el.deposit.value = String(depositAmount);
    }

    if (depositAmount > 0 && accountValues.length > 0) {
      const calculation = this.#calculate({ accountValues, depositAmount });

      const highestNewTotal = [...calculation].sort((a, b) => b.newValue - a.newValue)[0].newValue;

      const target = Math.max(...calculation
        .filter(account => account.add > 0)
        .map(account => account.newValue));

      this.#el.results.querySelector('#target-balance')!.innerHTML = `${target.toLocaleString()} CHF`

      for (let result of calculation) {
        const fragment = this.#templates.chartDataColumn.content.cloneNode(
          true,
        ) as DocumentFragment;
        const dataColumn = fragment.firstElementChild as HTMLElement;
        dataColumn.querySelector(".current-amount")!.innerHTML = `${result.originalValue.toLocaleString()}`;
        dataColumn.querySelector(".amount-to-add")!.innerHTML = `${result.add.toLocaleString()}`;
        dataColumn.querySelector(".new-total")!.innerHTML = `${result.newValue.toLocaleString()}`;
        dataColumn
          .querySelector(".chart-bar-current")!
          .setAttribute("style", `--current-amount: ${result.originalValue / highestNewTotal}`);
        dataColumn
          .querySelector(".chart-bar-to-add")!
          .setAttribute("style", `--amount-to-add: ${result.add / highestNewTotal}`);

        this.#el.chartData.append(dataColumn);
      }

      this.#el.results.classList.remove("hidden");
    }
  }

  #getUrl() {
    const url = new URL(window.location.href);

    const accountValues = url.searchParams.getAll("account-value").map(Number);
    const depositAmount = Number(url.searchParams.get("deposit-amount"));

    return { accountValues, depositAmount };
  }

  protected addAccount(value = 0) {
    this.#accountsCount++;
    if (this.#accountsCount <= this.MAX_ACCOUNTS) {
      const fragment = this.#templates.inputTemplate.content.cloneNode(true) as DocumentFragment;
      const newRow = fragment.firstElementChild as HTMLElement;
      const newInput = newRow.querySelector("input");
      if (!newInput) {
        throw "Input not found";
      }
      newInput.setAttribute("value", String(value));

      newRow.querySelector("button")?.addEventListener("click", () => {
        if (this.#accountsCount > this.MIN_ACCOUNTS) {
          newRow.remove();
          this.#accountsCount--;
        }
      });

      this.#el.inputs.append(newRow);
    }
  }

  protected setDeposit(value = 0) {
    this.#el.deposit.value = String(value);
  }

  #calculate({ accountValues, depositAmount }: { accountValues: number[]; depositAmount: number }) {
    return distributeAmount(accountValues, depositAmount);
  }
}

export default App;
