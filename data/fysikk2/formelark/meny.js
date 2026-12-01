const formulaSheetMenu = document.getElementById('formula-sheet-menu');
const formulaSheetForm = formulaSheetMenu.querySelector('form');
const printButton = formulaSheetForm.querySelector('button');
const printOptions = [...formulaSheetForm.querySelectorAll('input[type="checkbox"]')];

function updatePrintSelection() {
  const selected = printOptions.filter(option => option.checked).map(option => option.value);
  formulaSheetForm.elements.deler.value = selected.join(',');
  printButton.disabled = selected.length === 0;
}

function closeFormulaSheetMenu() {
  formulaSheetMenu.open = false;
  formulaSheetMenu.querySelector('summary').focus();
}

formulaSheetForm.addEventListener('change', updatePrintSelection);
formulaSheetForm.addEventListener('submit', closeFormulaSheetMenu);
formulaSheetMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && formulaSheetMenu.open) {
    event.preventDefault();
    closeFormulaSheetMenu();
  }
});
document.addEventListener('click', event => {
  if (formulaSheetMenu.open && !formulaSheetMenu.contains(event.target)) {
    formulaSheetMenu.open = false;
  }
});
updatePrintSelection();
