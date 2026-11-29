if (confirm("Экспорт списков завершен! Закрыть эту вкладку?")) {
	chrome.runtime.sendMessage({ action: "closeTab" });
}
