var container;
var params;
var instruction;
var update;

function createElement(data) {
	var ls = document.createElement("div");
	ls.className = "ls";
	var title = document.createElement("span");
	title.className = "title";
	title.innerText = data.title;
	ls.appendChild(title);
	var color = document.createElement("span");
	color.className = "color";
	color.style.backgroundColor = data.color;
	color.onclick = function () {
		if (chrome.runtime.openOptionsPage) {
			chrome.runtime.openOptionsPage();
		} else {
			window.open(chrome.runtime.getURL('options.html'));
		}
		setEditStorageObject({ "ls": data.ls });
		communication.send({ action: "updateOptins" });
	}
	ls.appendChild(color);
	container.appendChild(ls);
}

window.onload = function () {
	params = document.getElementById("params");
	params.onclick = function () {
		if (chrome.runtime.openOptionsPage) {
			chrome.runtime.openOptionsPage();
		} else {
			window.open(chrome.runtime.getURL('options.html'));
		}
	};
	instruction = document.getElementById("instruction");
	instruction.onclick = function () {
		window.open(chrome.extension.getURL('instruction.html'), '_blank').focus();
	}
	update = document.getElementById("update");
	update.onclick = function () {
		// Обращаемся напрямую к фоновому скрипту
		chrome.runtime.getBackgroundPage(function (bg) {
			if (bg && bg.updateExportLists) {
				bg.updateExportLists();
				window.close(); // Закрываем именно окно попапа после запуска
			}
		});
	}
	container = document.getElementById("container");
	createMarks(getStorageObject());
}

//---
function createMarks(data) {
	container.innerHTML = "";
	for (key in data) {
		data[key]["ls"] = key;
		createElement(data[key]);
	}
}