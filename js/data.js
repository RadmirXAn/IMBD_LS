var data_ls = "imbd_ls";
var data_edit = "imbd_edit";

function getStorageObject(){
	return JSON.parse( localStorage.getItem( data_ls ) ) || {};
}

function setStorageObject(value){
	localStorage.setItem(data_ls, JSON.stringify(value));
}

function getEditStorageObject(){
	return JSON.parse( localStorage.getItem( data_edit ) ) || {};
}

function setEditStorageObject(value){
	localStorage.setItem(data_edit, JSON.stringify(value));
}