function waitForAndClick(selector, callback) {
  // 1. Проверяем, вдруг элемент уже на месте
  const existing = document.querySelector(selector);
  if (existing) {
    existing.click();
    if (typeof callback === 'function') callback(); // Вызываем колбек здесь
    return;
  }

  // 2. Если элемента еще нет, следим за изменениями на странице
  const observer = new MutationObserver((mutations, obs) => {
    const element = document.querySelector(selector);
    if (element) {
      element.click();
      obs.disconnect();
      if (typeof callback === 'function') callback(); // И здесь
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

//Нажимаем все кнопки и закрываем окно
waitForAndClick(".ipc-responsive-button--transition-s > span:nth-child(2)", function() {
	waitForAndClick("li.ipc-list__item:nth-child(2) > span:nth-child(2)", function() {
		waitForAndClick("a.ipc-btn:nth-child(3) > span:nth-child(1)", function() {
			chrome.runtime.sendMessage({ action: "closeTab" });
		});
	});
});
