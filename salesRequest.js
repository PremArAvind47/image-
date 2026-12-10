$.ajaxSetup({
    statusCode: {
        401: function () {
            location.reload();
        }
    }
});

var isEoiAllow = false;
var enqSFDCName = "";
var customerMobileNo1 = "";
var customerFullname1 = "";
var customerEmail1 = ""

var channelPartnerArray = [];
var enqArray = [];

var HTML_LOST = '';
var HTML_HOT = '';
var HTML_WARM = '';
var HTML_COLD = '';
var RATING_REASON_VAL = '';

var sourcing_m_email = "";
var vertical_head_email = "";
var sourcing_tl_email = "";

$(document)
    .ready(
        function () {

            /* Added by A */
            HTML_HOT += '<option value=""></option>'
                + '<option value="EOI Submitted / Booked">EOI Submitted / Booked</option>'
                + '<option value="Interested / Under Negotiation">Interested / Under Negotiation</option>';

            HTML_WARM += '<option value=""></option>'
                + '<option value="Interested / Under Negotiation">Interested / Under Negotiation</option>'
                + '<option value="Needs time to discuss with Family">Needs time to discuss with Family</option>'
                + '<option value="Needs time to decide on Inventory">Needs time to decide on Inventory</option>'
                + '<option value="Needs time to finalise Pricing / Budget">Needs time to finalise Pricing / Budget</option>'
                + '<option value="Needs time to visit the site">Needs time to visit the site</option>';

            HTML_COLD += '<option value=""></option>'
                + '<option value="Payment Plan issues">Payment Plan issues</option>'
                + '<option value="Possession Timeline issues">Possession Timeline issues</option>'
                + '<option value="Inventory Availability issues">Inventory Availability issues</option>'
                + '<option value="Design / Size issues">Design / Size issues</option>'
                + '<option value="Budget / Finance issues">Budget / Finance issues</option>'
                + '<option value="Pricing / Other Charges issues">Pricing / Other Charges issues</option>'
                + '<option value="Specification / Amenities issues">Specification / Amenities issues</option>'
                + '<option value="Location / Neighbourhood issues">Location / Neighbourhood issues</option>'
                + '<option value="Not Contactable / Connection issues">Not Contactable / Connection issues</option>'
                + '<option value="Personal issues">Personal issues</option>';

            $('#sourceOfFundingLoanLabel').click(function () {
                $('#sourceFundingSlider').show();
            });

            $('#sourceOfFundingLabel').click(function () {
                $('#sourceFundingSlider').hide();
                $('#loan_bank_name_div').removeClass('requiredField');
                $('#loan_bank_name_id').removeClass('requiredField');
            });
            $('.lostReasonSelect').click(function () {
                $('#LostReasonDivId').show();
                $('#followupTypeID').hide();
                $('#followupDateID').hide();
                $('#LostReasonID').addClass('requiredField');
                $('#followtype').removeClass('requiredField');
                $('#followdate').removeClass('requiredField');
                $('#ratingReasonRR').removeClass('requiredField');
                $('#ratingReasonRRDivId').hide();
            });
            $('.NoLostReasonSelected')
                .click(
                    function () {
                        $('#LostReasonDivId').hide();
                        $('#followupTypeID').show();
                        $('#followupDateID').show();
                        $('#LostReasonID').removeClass(
                            'requiredField');
                        $('#followtype').addClass(
                            'requiredField');
                        $('#followdate').addClass(
                            'requiredField');
                        $('#ratingReasonRRDivId').show();
                        $('#ratingReasonRR').addClass(
                            'requiredField');
                        var rating = $(this).find('input')
                            .val();
                        if (rating == "Hot") {
                            $('#ratingReasonRR').empty();
                            $('#ratingReasonRR').append(
                                HTML_HOT);
                        } else if (rating == "Warm") {
                            $('#ratingReasonRR').empty();
                            $('#ratingReasonRR').append(
                                HTML_WARM);
                        } else if (rating == "Cold") {
                            $('#ratingReasonRR').empty();
                            $('#ratingReasonRR').append(
                                HTML_COLD);
                        }

                        $(
                            "#ratingReasonRR option[value='"
                            + RATING_REASON_VAL
                            + "']").attr(
                            'selected', true)
                    });
            /* END Added by A */

            $('[data-toggle="tooltip"]').tooltip();

            $("#mainPageLoad").fadeOut("slow");
            $("#sourceFundingValue").hide();
            // if($("#projectid").val()==='a1l6F0000080iilQAA'||$("#projectid").val()==='a1l6F000004QtUZQA0'||$("#projectid").val()==='a1l6F000004Q3l6QAC'||$("#projectid").val()==='a1l6F0000080irTQAQ')

            // if($("#hdrEnqName").val())

            // $("#btneoi").show();
            // $("#desiredUnitType1").hide();

            $(document).on('focus', '.autocomplete-off:input',
                function () {
                    $(this).attr('autocomplete', 'nope');
                });
            /*
             * var resp=fetchData('getSalesDropDowns',null,"GET");
             * loadReferenceListById("budget",resp.objectMap.budgetList);
             */
            onPageLoad();
            /* $('#mainPageLoad').hide(); */
            $("#enquiryRequestBasicInfoForm").find(
                "input,select,textarea").attr("tabIndex", "-1");
            /*
             * Commented By Satheesh Kyahtam Issue - Tabindex not
             * working at the time of sales tab fill
             */
            // $("#enquiryRequestAddressInfoForm").find("input,select,textarea").attr("tabIndex","-1");
            getTower();
            $('#tower').change(function () {
                var value = $(this).val();

                getunittype($('#tower').val(), "");
                getUnit($('#tower').val());
                getfband($('#tower').val());
                // getFloor(value);
            });
            $('#floor').change(function () {
                var value = $(this).val();
                getunittype($('#tower').val(), value);
            });
            $('#unit').change(
                function () {
                    var value = $(this).val();
                    $(".unitname").val(
                        $(this).find("option:selected").val());
                    // getunittype($('#tower').val(),value);
                });

            $(this).scrollTop(0);

            // getClosingManagersList();

        });

function generatePaymentLink() {
    $.get("quickInvoiceGenerator", {
        "name": $('#firstName').val() + " " + $('#lastName').val(),
        "email": $('#email').val(),
        "mobileNo": $('#mobileNo').val(),
        "amount": $('#amountinLink').val(),
        "enq_name": $(".enquiryId").val(),
        "enq_sfid": $("#enquirysfid").val()
        /*
         * http://10.21.24.46:8084/UserEnqury/quickInvoiceGenerator?
         * name=Satheesh%20K& email=sathish.kyatham@godrejproperties.com &amount=1&
         * mobileNo=9987677726 &enq_name=ENQ%20%201234 &enq_sfid=12345dfdsaf
         */
    }, function (data) {
        // alert(data);
        alert("Link Send o mobile no");
    });
}

function checkStatus() {
    $.get("quickInvoiceStatusCheck", {
        "reference_no": $('#firstName').val(),
        "order_no": $('#email').val()
    }, function (data) {
        // alert(data);
        // alert("Link Send o mobile no");
    });
}

function getTower() {

    $.get("getTowerMaster", {
        "project_code": $('.projectSfid').val()
    }, function (data) {

        $("#tower").html("");
        var html = "";
        html = html + '<option value=""></option>';
        for (var i = 0; i < data.length; i++)
            html = html + '<option value="' + data[i].tower_code__c + '">'
                + data[i].tower_name__c + '</option>';

        $("#tower").html(html);
        if ($(".towername").val() != '') {

            getUnit($(".towername").val());
            getfband($(".towername").val());

            $("#tower").val($(".towername").val());
            getunittype($(".towername").val(), "");

        }
    });
}

function getfband(code) {

    $.get("getTowerBand", {
        "project_code": $('.projectSfid').val(),
        "tower_code": code
    }, function (data) {
        $("#fband").html("");
        var html = "";
        html = html + '<option value=""></option>';
        // alert(data.length);
        for (var i = 0; i < data.length; i++)
            html = html + '<option value="' + data[i].name + '">'
                + data[i].name + '</option>';

        $("#fband").html(html);

        if ($(".bandname").val() != '') {
            $("#fband").val($(".bandname").val());

        }
    });
}

function getUnit(code) {

    $.get("gethouseunit", {
        "project_code": $('.projectSfid').val(),
        "tower_code": code,
        "floor_code": "",
        "unit": ""
    }, function (data) {
        $("#unit").html("");
        var html = "";
        html = html + '<option value=""></option>';
        // alert(data.length);
        for (var i = 0; i < data.length; i++)
            html = html + '<option value="' + data[i].sfid + '">'
                + data[i].propstrength__house_unit_no__c + '</option>';

        $("#unit").html(html);

        if ($(".unitname").val() != '') {
            $("#unit").val($(".unitname").val());
        }

    });
}

function getFloor(code) {

    $.get("getFloor", {
        "project_code": $('.projectSfid').val(),
        "tower_code": code
    }, function (data) {
        $("#floor").html("");
        var html = "";
        html = html + '<option value=""></option>';
        // alert(data.length);
        for (var i = 0; i < data.length; i++)
            html = html + '<option value="'
                + data[i].propstrength__floor_number__c + '">'
                + data[i].floor_name__c + '</option>';

        $("#floor").html(html);
    });
}

function getunittype(tcode, fcode) {

    $
        .get(
            "getunittype",
            {
                "project_code": $('.projectSfid').val(),
                "tower_code": tcode,
                "floor_code": fcode
            },
            function (data) {
                $("#radioBtnCol").html("");
                var html = "";
                for (var i = 0; i < data.length; i++) {
                    $("#xyz").show();
                    if (1 === i)
                        html = html
                            + "<label class='btn btn-primary active'>";
                    else
                        html = html + "<label class='btn btn-primary'>";

                    html = html
                        + "<input type='radio' id='desiredUnitType"
                        + i
                        + "' class='desiredUnitType' name='enquiryReport.desiredUnitType' value='"
                        + data[i].propstrength__unit_type__c
                        + "' >"
                        + data[i].propstrength__unit_type__c
                        + "</label>";

                    // html=html+'<option
                    // value="'+data[i].propstrength__floor_number__c+'">'+data[i].floor_name__c+'</option>';
                }

                $("#radioBtnCol").html(html);

                $(
                    'input.desiredUnitType[value="'
                    + $("#desiredUnitType").val() + '"]')
                    .trigger('click');

            });
}

function getDealDone() {

    $.get("getDealDone", {
        "tokenid": $('#tokenId').val()
    }, function (data) {
        // alert("update");
    });
}

function onPageLoad() {
    if ($("#isView").val() == 'Y') {
        $("#salesTabId").hide();
        $("#basicInfoSaveBtn").hide();

        $("#inventoryTab").hide();
        $("#costsheetTab").hide();

        $("#basicInfoNxtBtn").hide();
        // $("#inventoryTab").hide();
    } else {
        $("#basicInfoSaveBtn").hide();
        $("#salesTabId").show();
        $("#basicInfoNxtBtn").show();
        // $("#inventoryTab").show();
    }
    var projectName = $('#projectName').val();
    if (projectName != "") {
        $("#projectTitle").html(projectName);
    }
    var projectSfid = $('.projectSfid').val();
    if (projectSfid == "") {
        $('.projectSfid').val("a1l6F000002dTpoQAE");// val("a20O0000002agRG");
    }

    var hasParam = $('#hasParam').val();
    if (hasParam === "true") {
        var enquiryType = $("#hiddenEnquiryType").val();
        $("#isReferredByChannelPartnerRadio" + enquiryType).trigger("click");
        /* isReferredChanged(enquiryType); */
        hideEnquirySourceByEnquiryType(enquiryType, null);
    }

    var countryCode = $('#countryCode').val();
    if (countryCode == "") {
        $('#countryCode').val("+91");
    }
    if ($("#viewType").val() === "SALESVIEW"
        && $("#loginRole").val() === "SALES") {
        getEnquiryForSales();

        $('.contactSalesView').attr("readonly", "readonly");
        $('.contactSalesView').addClass('disableInputs');
    } else {
        getExistingInfo();
    }

    $("#contactDiv").addClass('disableCol');

    if ($("#isView").val() != 'Y') {
        $("#toggleMobileBtn").show();
    }
    var maskedMobileNo = $("#mobileNumberMasked").val();
    if (maskedMobileNo != undefined && maskedMobileNo != '') {
        $("#mobileNo").val(maskedMobileNo);
        $('#hdrCustomerMobileNo').text(
            $('.selected-dial-code').text() + " " + maskedMobileNo);
    }
}

//function toggleMobileVisibility() {
//	let mobileDiv = $("#hdrCustomerMobileNo");
//	let toggleButton = $("#toggleMobileBtn");
//
//	if (toggleButton.text() === "Viewed") {
//		// Mask the mobile number if currently unmasked
////		let maskedMobileNo = $("#mobileNumberMasked").val();
//		mobileDiv.text($('.selected-dial-code').text() + " "
//				+ (maskedMobileNo || "****"));
//		toggleButton.text("View");
//	} else {
//		mobileDiv.text($('.selected-dial-code').text() + " "
//				+ $('#hiddenMobileNo').val());
//		toggleButton.text("Viewed");
//		swal({
//			title : "This activity has been logged for audit purposes.",
//			text : "",
//			timer : 3000,
//			type : "info",
//		});
//	}
//}


//function toggleMobileVisibility() {
//    let mobileDiv = $("#hdrCustomerMobileNo");
//    let toggleButton = $("#toggleMobileBtn");
//    let contactSfid = $("#contactSfid").val();
//
//    if (!contactSfid || contactSfid.trim() === "") {
//        swal("Contact SFID is missing!", "Please provide a valid contactSfid.", "warning");
//        return;
//    }
//
//    if (toggleButton.text() === "View") {
//        toggleButton.prop("disabled", true); // disable button during API call
//
//        // Make API call to get contact details
//
//            	
//        var response =fetchData('getContactByContactSfid?contactSfid=' + contactSfid,null,'GET');
//        console.log("Response ",response);
//                if (response.status && response.data) {
//                    let contact = response.data[0];
//                    let mobileNo = contact.mobileNumber || ""; // adjust this key as needed
//
//                    // Show the number
//                    mobileDiv.text(mobileNo);
//                    
//                    // Change button to "Hide"
//                    toggleButton.text("Hide");
//
//                    // Show swal
//                    swal({
//                        title: "This activity has been logged for audit purposes.",
//                        text: "",
//                        timer: 3000,
//                        type: "info",
//                    });
//                } else {
//                    swal("No contact found!", "", "warning");
//                }
//    }else{
//    	toggleButton.text("Hide");
//    	mobileDiv.text('');
//    }
//}

//function toggleMobileVisibility() {
//    let mobileDiv = $("#hdrCustomerMobileNo");
//    let toggleButton = $("#toggleMobileBtn");
//    let contactSfid = $("#contactSfid").val();
//    let projectId=$("#projectId").val();
//    let userId= $("#userid").val();
//
//    if (!contactSfid || contactSfid.trim() === "") {
//        swal("Contact SFID is missing!", "Please provide a valid contactSfid.", "warning");
//        return;
//    }
//
//    if (toggleButton.text() === "View") {
//        toggleButton.prop("disabled", true); // disable button during API call
//
//        // Make API call to get contact details
//        var response = fetchData('getContactByContactSfid?contactSfid=' + contactSfid, null, 'GET');
//        console.log("Response ", response);
//
//        if (response.status && response.data) {
//            let contact = response.data[0];
//            let mobileNo = contact.mobileNumber || "";
//
//            // Show the actual mobile number
//            mobileDiv.text(mobileNo);
//
//            // Change button to "Hide"
//            toggleButton.text("Hide");
//
//            // Log activity
//            swal({
//                title: "This activity has been logged for audit purposes.",
//                text: "",
//                timer: 3000,
//                type: "info",
//            });
//        } else {
//            swal("No contact found!", "", "warning");
//        }
//
//        toggleButton.prop("disabled", false); // re-enable button
//    } else {
//        // Mask the number - show only last 4 digits
//    	 let actualNo = mobileDiv.text();
//         let maskLength = actualNo.length > 0 ? actualNo.length : 10;
//         let masked = '*'.repeat(maskLength);
//         mobileDiv.text(masked);
//
//        // Change button back to "View"
//        toggleButton.text("View");
//    }
//}

function toggleMobileVisibility() {
    let mobileDiv = $("#hdrCustomerMobileNo");
    let toggleButton = $("#toggleMobileBtn");
    let contactSfid = $("#contactSfid").val();
    let projectId = $("#projectId").val();
    let userId = $("#userid").val();

    if (!contactSfid || contactSfid.trim() === "") {
        swal("Contact SFID is missing!", "Please provide a valid contactSfid.", "warning");
        return;
    }

    if (toggleButton.text() === "View") {
        toggleButton.prop("disabled", true); // disable button during API call

        // Prepare JSON payload
        let payload = {
            contactSfid: contactSfid,
            userId: parseInt(userId),
            projectSfid: projectId
        };

        // Make AJAX POST request
        $.ajax({
            url: 'getContactByContactSfid',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(payload),
            success: function (response) {
                console.log("Response ", response);

                if (response.status && response.data) {
                    let contact = response.data[0];
                    let mobileNo = contact.mobileNumber || "";

                    // Show the actual mobile number
                    mobileDiv.text(mobileNo);

                    // Change button to "Hide"
                    toggleButton.text("Hide");

                    // Log activity
                    swal({
                        title: "This activity has been logged for audit purposes.",
                        text: "",
                        timer: 3000,
                        type: "info",
                    });
                } else {
                    swal("No contact found!", "", "warning");
                }

                toggleButton.prop("disabled", false); // re-enable button
            },
            error: function (xhr, status, error) {
                console.error("Error occurred:", error);
                swal("An error occurred!", "Please try again later.", "error");
                toggleButton.prop("disabled", false); // re-enable button
            }
        });
    } else {
        // Mask the number - show only asterisks
        let actualNo = mobileDiv.text();
        let maskLength = actualNo.length > 0 ? actualNo.length : 10;
        let masked = '*'.repeat(maskLength);
        mobileDiv.text(masked);

        // Change button back to "View"
        toggleButton.text("View");
    }
}


function getEnquiryForSales() {
    debugger
    var projectSfid = $('.projectSfid').val();
    var token = $('#token').val();
    var contactId = $("#contactId").val(); // Ensure this field exists and has the correct value

    if (!projectSfid || !token || !contactId) {
        console.error("Missing required parameters: projectSfid, token, or contactId");
        return;
    }

    // Fetch data from the new API
    var salesDataResp = fetchData("getEnquirySalesData?projectid=" + projectSfid + "&token=" + token + "&contactId=" + contactId, null, "GET");

    if (salesDataResp.success) {
        // Populate UI with enquiry list data
        populateSearchEnquiry(salesDataResp, true); // Passing the entire response

        // Show/hide elements based on token
        if (token.includes("G") || token.includes("E") || token.includes("MS")) {
            $("#paymentDetailsTab").show();
        }

        // Process and log enquiry list
        if (salesDataResp.enquiryList && salesDataResp.enquiryList.length > 0) {
            salesDataResp.enquiryList.forEach(function (enquiry) {
                console.log("Enquiry ID: " + enquiry.id);
                console.log("Allow Payment: " + enquiry.isAllowCCPaymentGateway);
                console.log("Allow Clone: " + enquiry.isallow_clone_enquiry);
            });
        }

        // Process contact data
        if (salesDataResp.contact) {
            console.log("Contact Name: " + salesDataResp.contact.name);
        }
    } else {
        console.error("Failed to fetch enquiry sales data: " + salesDataResp.message);
    }
}


function getSalesDetails(event) {
    event.preventDefault();
    var resp = fetchData('getSalesDropDowns', null, "GET");
    loadReferenceListById("budget", resp.objectMap.budgetList);
    loadReferenceListById("purpose", resp.objectMap.purposeList);
    loadReferenceListById("occupation", resp.objectMap.occupationList);
    loadReferenceListById("requiredPossesionTimeLine",
        resp.objectMap.possessionTimeLineList);
    loadReferenceListById("currentResidence",
        resp.objectMap.currentResidenceList);
    /* loadReferenceListById("salutation",resp.objectMap.salutationList); */
    /* loadReferenceListById("typologicalArea",resp.objectMap.typologicalAreaList); */
    /* loadReferenceListById("country",resp.objectMap.countryList); */
}

function saveBaseInfo(event, el) {
    event.preventDefault();
    /* $("#mainPageLoad").show(); */
    populateComments();
    submitIt("enquiryRequestBasicInfoForm", "saveBaseInfo", "savebasicInfoResp");
}

function saveAddressInfo(event, el) {

    /* segregation new and old sales comments */
    // var newCommentInput = $('#newCommentInput').val()+"\n";
    // var oldCommentInput = $('#enquiryNonEditComment').val();
    // $('#enquiryNonEditComment').val(newCommentInput + oldCommentInput);
    /* END segregation new and old sales comments */
    // debugger;
    if ($('#userid').val() != "null") {
        populateComments();
        submitIt("enquiryRequestAddressInfoForm", "saveAddressInfo",
            "saveAddressInfoResp");
        getDealDone();
    } else {

        swal({
            title: "Your Session Has been Expired, please login again",
            text: "",
            icon: "success",
            // type: "error",
            dangerMode: true,
        }).then(function (isConfirm) {
            if (isConfirm) {
                var url = $("#contextPath").val();
                window.location.href = url + "/" + "saleslogin";
            }
        });
    }
}

function saveAddressInfoEOI(event, el) {
    populateComments();

    submitIt("enquiryRequestAddressInfoForm", "saveAddressInfo",
        "saveAddressInfoRespEOI");
    // getDealDone();
}

function submitAddressInfo(event, el) {
    populateComments();
    submitIt("enquiryRequestAddressInfoForm", "saveAddressInfo",
        "submitAddressInfoResp");
}

function submitAddressInfoResp(data) {
    if (data.success) {
        var hasParam = $('#hasParam').val();
        if (hasParam === "false") {
            var url = $("#contextPath").val();
            window.location.href = url + "/" + "salesDeskSearch" + "/"
                + $(".projectSfid").val() + "/" + $('#projectName').val();

        } else {
            /* showMessage(data); */
            if (data.success) {
                switchToNextTab();
            }
        }
    } else {
        showMessage(data);
    }
}

function saveAddressInfoResp(data) {
    debugger
    if (data.success) {
        var hasParam = $('#hasParam').val();
        if (hasParam === "false") {
            var enq = data.objectMap.EnquiryRequest;
            var url = $("#contextPath").val();
            var projectSfid = enq.project == null ? '' : enq.project.sfid;
            var enquirySfid = enq.sfid;
            var primaryContactSfid = enq.contact == null ? ''
                : enq.contact.sfid;
            var token = $("#token").val();
            var tokenid = $("#tokenId").val();
            ;
            // alert("projectid:-"+$("#projectid").val())
            // getDealDone();

            window.location.href = url + "/assignedusers?userId="
                + $("#userid").val() + "&projectid="
                + $("#projectid").val() + "&projectname="
                + $("#projectname").val();

        } else {
            /* showMessage(data); */
            if (data.success) {
                switchToNextTab();
            }
        }
    } else {
        showMessage(data);
    }
}

function saveAddressInfoRespEOI(data) {
    debugger
    if (data.success) {
        var hasParam = $('#hasParam').val();
        if (hasParam === "false") {
            var enq = data.objectMap.EnquiryRequest;
            var url = $("#contextPath").val();
            var projectSfid = enq.project == null ? '' : enq.project.sfid;
            var enquirySfid = enq.sfid;
            var primaryContactSfid = enq.contact == null ? ''
                : enq.contact.sfid;
            var token = $("#token").val();
            var tokenid = $("#tokenId").val();
            ;

            $('#paymentDetailsTab').css('display', 'block');
            $('#paymentDetailsTab a[href="#tab3"]').trigger('click');

            window.location.href = url + "/assignedusers?userId="
                + $("#userid").val() + "&projectid="
                + $("#projectid").val() + "&projectname="
                + $("#projectname").val();

        } else {
            /* showMessage(data); */
            if (data.success) {
                switchToNextTab();
            }
        }
    } else {
        showMessage(data);
    }
}

function saveAddressInfoRespEOI(data) {
    debugger
    if (data.success) {
        var hasParam = $('#hasParam').val();
        if (hasParam === "false") {
            var enq = data.objectMap.EnquiryRequest;
            var url = $("#contextPath").val();
            var projectSfid = enq.project == null ? '' : enq.project.sfid;
            var enquirySfid = enq.sfid;
            var primaryContactSfid = enq.contact == null ? ''
                : enq.contact.sfid;
            var token = $("#token").val();
            var tokenid = $("#tokenId").val();
            ;

            $('#paymentDetailsTab').css('display', 'block');
            $('#paymentDetailsTab a[href="#tab3"]').trigger('click');

        } else {
            /* showMessage(data); */
            if (data.success) {
                switchToNextTab();
            }
        }
    } else {
        showMessage(data);
    }
}

function saveRequirementRequest(event, el) {
    populateComments();
    submitIt("enquiryRequestRequirementInfoForm", "saveRequirementInfo",
        "saveRequirementInfoResp");
}

function saveOtherRequest(event, el) {
    populateComments();
    submitIt("enquiryRequestOtherInfoForm", "saveOtherInfo",
        "saveOtherInfoResp");
}

function populateBasicInfo(enq, contact) {

    $('#hdrTokenId').text($('#tokenId').val());
    if (!isEmpty(enq)) {
        $('.enquiryId').val(enq.enquiryId);
        $('#enquirysfid').val(enq.sfid);
        $('#enquiry_name').val(enq.name);
        $('.contactReferralId').val(enq.contact_referral__c);
        $('#hdrEnqName').text(enq.name);
        /*
         * If Enquiry sync failed or equiry getting blank then we hide the sales
         * tab buttons
         */

        WALKINSOURCE_GV = enq.walkInSource;

        enqSFDCName = enq.name;

        if (enq.contactId != null) {
            $("#btneoi").show();
            $("#salsbtnsaveDiv").show();
            $("#syncIdDivSales").hide();
        } else {
            $("#btneoi").hide();
            $("#salsbtnsaveDiv").hide();
            $("#syncIdDivSales").show();
        }
        /*
         * if(enq.name!="null" || enq.name!="") { $("#btneoi").show();
         * $("#salsbtnsaveDiv").show(); $("#syncIdDivSales").hide(); } else {
         * $("#btneoi").hide(); $("#salsbtnsaveDiv").hide();
         * $("#syncIdDivSales").show(); }
         */
        $('#primarycontactsfid').val(enq.contact.sfid);
        $('#projectsfid').val(enq.project.sfid);
        /* $('.enquirysfid').val(enq.sfid); */
        /* $('.enquirysfid').removeAttr("disabled"); */
        $('.enquiryId').removeAttr("disabled");
        /* $('isReferredByChannelPartner') */
        var projectSfid = enq.project == null ? "" : enq.project.sfid;
        $('.projectSfid').val(projectSfid);
        var channelPartner = enq.channelPartner;
        var brokerContact = enq.brokerContact;
        if (!isEmpty(channelPartner)) {
            $('#channelPartnerName').val(channelPartner.name);
            $('#channelPartnerSfid').val(channelPartner.sfid);
            $('#channelPartnerId').val(channelPartner.channelPartnerId);
            loadBrokerContacts();
        }
        if (!isEmpty(brokerContact)) {
            $('#brokerContact').val(brokerContact.sfid);
            $('#brokerContactId').val(brokerContact.contactId);
        }
        var cpHS = enq.isReferredByChannelPartnerFlag;
        /* $('label[labelName="isReferredByChannelPartner"]').removeClass("active"); */
        $('#isReferredByChannelPartnerInput').val(
            enq.isReferredByChannelPartner);

        if (cpHS != null && cpHS != "") {
            $(
                'label[labelName="isReferredByChannelPartner"][value="'
                + cpHS + '"]').trigger("click");
            hideEnquirySourceByEnquiryType(cpHS, null);
        } else {

            if (!isEmpty(channelPartner) && !isEmpty(brokerContact)
                && enq.isReferredByChannelPartner === 'Partner') {
                $("#isReferredByChannelPartnerRadioCP").trigger("click");
            } else if (enq.isReferredByChannelPartner === 'Direct'
                && !isEmpty(enq.walkInSource)) {
                $("#isReferredByChannelPartnerRadioD").trigger("click");
            } else if (enq.isReferredByChannelPartner === 'Partner'
                && !isEmpty(enq.otherChannelPartner)) {
                $("#isReferredByChannelPartnerRadioO").trigger("click");
            }
            hideEnquirySourceByEnquiryType(null, enq);
        }
        /* isReferredChanged(cpHS); */

        // $('#walkInSource').val(enq.walkInSource);
        $('#walkInSource option[value="' + enq.walkInSource + '"]').attr(
            'selected', 'selected');

        $('#walkInSourceDetail').val(enq.walkInSourceDetail);
        if (enq.phasedto != null)
            $('#phasedto').val(enq.phasedto.sfid);
        // alert(enq.otherChannelPartner);
        $('#otherChannelPartnerName').val(enq.otherChannelPartner);
        $('#otherChannelPartnerMobile').val(enq.cp_GPL_CP_Mobile__c);

        /* $('input[name="desiredUnitType"][value="'+enq.desiredUnitType+'"]').trigger('click'); */

        $('.enquiryId').val(enq.enquiryId);
        loadEnquiryReport(enq);
        if (!isEmpty(contact = enq.contact)) {
            contact = enq.contact;
        } else if (!isEmpty(enq.contactId)) {
            contact = enq.contactId;
        }
        if (!isEmpty(channelPartner)) {
            $("#channelPartnerSfidCS").val(enq.channelPartner.sfid);
        }
        if (enq.enquiryStatus == "Initiate Offer") {
            $('#internationalSMId').attr("readonly", "readonly");
            $('#internationalSMId').addClass('disableInputs');
        }
        if (enq.are_you_an_NRI__c == "Yes") {
            $('.are_you_nri_labelNo').removeClass('active');
            $('.are_you_nri_labelYes').addClass('active');
            $('#areYouAnNRINo').prop('checked', false);
            $('#areYouAnNRIYes').prop('checked', true);
            $('.country_as_international_proof_div').show();
        }
        // else if(enq.are_you_an_NRI__c=="No")
        // {
        // $('.country_as_international_proof_div').hide();
        // }
        // else
        // $('.country_as_international_proof_div').show();
        $('#country_as_international_proof_id').val(
            enq.customer_location_at_the_time_of_booking__c);
        $('.country_as_international_proof_class').val(
            enq.customer_location_at_the_time_of_booking__c);
        $('.areYouAnNRI_class').val(enq.are_you_an_NRI__c);

    }

    if (!isEmpty(contact)) {
        /* $('#salutation').val(contact.salutation); */

        // Added By A
        $('#hdrCustomerName').text(contact.firstName + " " + contact.lastName);
        customerFullname1 = contact.firstName + " " + contact.lastName;
        customerEmail1 = contact.otherEmail;
        $('.customerNameBtn').text(
            '"' + contact.firstName + ' ' + contact.lastName + '"')
        // END Added By A

        $('.contactId').val(contact.contactId);
        $('.contactId').removeAttr("disabled");

        $('#firstName').val(contact.firstName);
        $('#lastName').val(contact.lastName);

        $('#email').val(contact.otherEmail);

        $('#dateOfBirth').val(getDate(contact.dateOfBirth));
        /* $('#ageGroup').val(contact.ageGroup); */
        /* $('#industry').val(contact.industry); */

        $('#addressLine1').val(contact.addressLine1);
        /* $('#addressLine2').val(contact.addressLine2); */
        var addressLine3 = contact.addressLine3 == null ? ""
            : contact.addressLine3;
        var addressLine2 = (contact.addressLine2 == null || contact.addressLine2 == 'null') ? ""
            : contact.addressLine2;
        $('#addressLine2').val(addressLine2 + addressLine3);
        $('.recordTypeID').val(contact.recordType);

        if (contact.recordType != "01290000000uHV8AAM") {
            // $('#addressLine2').removeClass('disableInputs');
            // $('#addressLine2').removeClass('readonly');
            // $('#addressLine2').removeAttr("readonly");
            $('.contactSalesViewEdit').removeAttr("readonly");
            $('.contactSalesViewEdit').removeClass('disableInputs');

        } else {
            // $('#addressLine2').addClass('disableInputs');

            $('.contactSalesViewEdit').attr("readonly");
            $('.contactSalesViewEdit').addClass('disableInputs');
            /*
             * $('#addressLine2').attr("readonly","readonly");
             * $('#addressLine2').addClass('disableInputs');
             */
        }

        $('#residentialState').val(contact.residentialState);
        $('#residentialCountry').val(contact.residentialCountry);
        $('#city').val(contact.city);
        $('#pinCode').val(contact.pinCode);
        $('#locality').val(contact.locality);
        loadContactReport(contact);
    }

    debugger
    if (!isEmpty(enq)) {
        populatePaymentDetails(enq);
    }

    // Scheme v2
    getSchemeSource('SALES');
    // END Scheme v2

    // schemeDropdown ();
}

function loadEnquiryReport(enq) {

    if (!isEmpty(enq) && !isEmpty(enq.enquiryReport)) {

        getEnqDtlFromSFDCAPI();

        $("#contributionReceipt_val").val(
            enq.enquiryReport.contributionReceipt_val);
        $("#loanEligibility_val").val(enq.enquiryReport.loanEligibility_val);
        $("#loan_bank_name_id").val(
            enq.enquiryReport.loan_bank_name.replace(',', ''));
        if (enq.enquiryReport.loan_bank_name.replace(',', '') == "Others") {
            $("#others_bank_name_id_div").show();
            $("#others_bank_name_id").val(
                enq.enquiryReport.others_bank_name.replace(',', ''));
        }

        // comment by A
        // $("#enquiryNonEditComment").val(enq.enquiryReport.enquiryNonEditComment);

        var enquiryReportId = enq.enquiryReport == null ? ''
            : enq.enquiryReport.enquiryReportId;
        $('.enquiryReportId').val(enquiryReportId);
        $(
            'input.vastuPreference[value="'
            + enq.enquiryReport.vastuPreference + '"]').trigger(
            'click');
        $(
            'input.unitAvailability[value="'
            + enq.enquiryReport.unitAvailability + '"]').trigger(
            'click');
        $(
            'input.accompaniedBy[value="' + enq.enquiryReport.accompaniedBy
            + '"]').trigger('click');
        $(
            'input.dealNegotiation[value="'
            + enq.enquiryReport.dealNegotiation + '"]').trigger(
            'click');
        $(
            'input.constructionStatus[value="'
            + enq.enquiryReport.constructionStatus + '"]').trigger(
            'click');
        $(
            'input.timeframeToBook[value="'
            + enq.enquiryReport.timeframeToBook + '"]').trigger(
            'click');

        $(
            'input.sourceOfFunding[value="'
            + enq.enquiryReport.sourceOfFunding + '"]').trigger(
            'click');
        $('#allocatedSalesManager')
            .val(enq.enquiryReport.allocatedSalesManager);
        $(
            'input.desiredUnitType[value="'
            + enq.enquiryReport.desiredUnitType + '"]').trigger(
            'click');
        $(
            'input.haveWeMetBefore[value="'
            + enq.enquiryReport.haveWeMetBefore + '"]').trigger(
            'click');

        // alert(enq.enquiryReport.cpComments);
        $('#purpose').val(enq.enquiryReport.purpose);
        $('#budget').val(enq.enquiryReport.budget);
        $('#otherChannelPartnerName').val(enq.enquiryReport.cpComments);
        loadTypologyList(enq.enquiryReport.desiredUnitType);
        if (enq.enquiryReport.dealNegotiation != null) {
            if ($("#salesViewType").val() != 'N') {
                $("#salsbtnsave").show();
            } else {
                $("#salsbtnsave").hide();
            }
            // if($("#projectid").val()==='a1l6F0000080iilQAA'||$("#projectid").val()==='a1l6F000004QtUZQA0'||$("#projectid").val()==='a1l6F000004Q3l6QAC'||$("#projectid").val()==='a1l6F0000080irTQAQ')
            isEoiAllow = true;
        }

        if ($("#salesViewType").val() === "SALESVIEWSUBMITTED") {

            $('.sales_submitted').attr("readonly", "readonly");
            $('.sales_submitted').addClass('disableInputs');
            $('#sourceFundingSlider').hide();
            $('#sourceFundingValue').show();
        }
        if (enq.enquiryReport.sourceOfFunding == 'Self Finance') {
            $("#sourceFundingValue").hide();
        } else {

            if (enq.enquiryReport.sourceOfFunding != null
                && enq.enquiryReport.sourceOfFunding != '') {
                $('#sourceFundingValue').show();
                $('#sourceFundingSlider').hide();

                if (enq.enquiryReport.loan_bank_name != null) {
                    $('#loan_bank_name_id').removeClass('disableInputs');
                    $('#loan_bank_name_div').removeClass('requiredField');

                }

            } else {
                $("#sourceFundingValue").hide();
            }
        }
        // alert("Trigger:-"+enq.enquiryReport.trigger1);
        $("#carpetAreaRequirement")
            .val(enq.enquiryReport.carpetAreaRequirement);
        $("#followtype").val(enq.enquiryReport.followType);
        $("#trigger1").val(enq.enquiryReport.trigger1);
        $("#barrier1").val(enq.enquiryReport.barrier1);
        $("#trigger2").val(enq.enquiryReport.trigger2);
        $("#barrier2").val(enq.enquiryReport.barrier2);

        setValue("#family_type", enq.enquiryReport.family_type);
        setValue("#micro_market", enq.enquiryReport.micro_market);


        // alert(enq.sourcing_Managers__c);
        // alert(enq.verticle__c);

        $("#verticalId").val(enq.verticle__c);
        $("#lrManagerId").val(enq.l_R_Manager__c);
        // alert(enq.verticle__c);
        // alert("53435"+enq.sourcing_Managers__c);
        // $("#sourcingManagerId").val(enq.sourcing_Managers__c);
        // var sourcingVal ="gshetty@godrejproperties.com";
        $("#sourcingManagerId").val(enq.sourcing_Managers__c);

        $("#enquirytypeID").val(enq.isReferredByChannelPartner);
        $('input.customerClassification[value="' + enq.enquiryRating + '"]')
            .trigger('click');
        $("#enquirysourceID").val(enq.enquirySource);
        $("#walkinsourceID").val(enq.walkInSource);
        $("#peakScodeID").val(enq.peak_Score__c);
        $("#peakFeedbackID").val(enq.peak_Feedback__c);
        $("#sourcingVerticleId").val(enq.sourcing_Vertical_Cluster_Head__c);
        $("#closingVerticleHeadId").val(enq.closing_Vertical_Cluster_Head__c);
        $("#referralSalesMId").val(enq.concurrent_Referral_Sales_Manager__c);
        $("#siteHeadId").val(enq.site_Head__c);

        /*
         * Changed by : Satheesh Kyatham Date : 27-07-2022 Task : Adding
         * Sourcing Verticle, Closing Verticle & Site Head Addtional Task :
         * Combining the methods into single methods,which is
         * getAllClosingManagersDataNew(),
         * getSourcingVerticleData(),getClosingVerticleData() and
         * getSiteHeadData() into getClosingManagersList()
         */

        /*
         * Task: - Call API for get maaped Sourcing Manager/Sourcing
         * Vertical-Cluster Head/Sourcing Team Lead data Date: 26-12-2023 Added
         * by Satheesh K Requested by Atul/Prakash Start
         */
        if (WALKINSOURCE_GV === "Channel Partner") {
            var urlGetSourcingUserData = "getSourcingTeamMappingData/"
                + $('#projectid').val() + "/" + WALKINSOURCE_GV + "/"
                + $('#channelPartnerSfid').val();
            $
                .getJSON(
                    urlGetSourcingUserData,
                    function (data) {
                        sourcing_m_email = data.sourcing_manager_email;
                        vertical_head_email = data.vertical_head_email;
                        sourcing_tl_email = data.sourcing_tl_email;
                        getClosingManagersList(
                            enq.sourcingmanger_email,
                            enq.closingmanger_email,
                            enq.sourcing_Vertical_Cluster_Head_email,
                            enq.closing_Vertical_Cluster_Head_email,
                            enq.site_Head_email,
                            enq.concurrent_Referral_Sales_Manager__c,
                            enq.l_R_Managers__c);
                        getSourcingTeamLeadManagersList(enq.sourcing_Team_Lead_email);
                    }).done(function () {
//						console.log("1727:-" + data);
            });
        } else {
            getClosingManagersList(enq.sourcingmanger_email,
                enq.closingmanger_email,
                enq.sourcing_Vertical_Cluster_Head_email,
                enq.closing_Vertical_Cluster_Head_email,
                enq.site_Head_email,
                enq.concurrent_Referral_Sales_Manager__c,
                enq.l_R_Managers__c);
            getSourcingTeamLeadManagersList(enq.sourcing_Team_Lead_email);
        }
        /* End */

        // getAllClosingManagersDataNew(enq.closingmanger_email)
        getClosingTeamLeadManagersList(enq.closing_Team_Lead_email);

        getInternationalSalesManagersList(enq.internationalSMDto);
        setDropdownValues(enq);
        // getSourcingVerticleData(enq.sourcing_Vertical_Cluster_Head__c);
        // getClosingVerticleData(enq.closing_Vertical_Cluster_Head__c);
        // getSiteHeadData(enq.site_Head__c);

        RATING_REASON_VAL = enq.rating_reason__c;

        $("#LostReasonID").val(enq.lost_reason_c__c);
        if (enq.phasedto != null) {
            $('.phasesfid').val(enq.phasedto.sfid);
            $('.phaseid').val(enq.phasedto.phaseId);
            $('.phasename').val(enq.phasedto.name);
        }

        // $( "#followDate" ).datepicker({ defaultDate: new
        // Date(enq.enquiryReport.followDate) });

        if (enq.enquiryReport.followDate != ''
            && enq.enquiryReport.followDate != null) {
            /* Changed By Satheesh K - 22-05-2020 */
            // alert(formatDateWithTime(enq.enquiryReport.followDate));
            $("#followdate").val(
                formatDateWithTime(enq.enquiryReport.followDate));
            /*
             * $("#fdate").hide(); $("#fdatevalue").show();
             */
        }
        /*
         * $('#followdate').datepicker({ startDate: new Date(), // controll
         * start date like startDate: '-2m' m: means Month endDate: '+60d'
         *
         * });
         */
        // Set EOI Tab Enable while alredy data saved
        if (enq.transactionType != undefined && enq.transactionType != null
            && enq.transactionType != '') {
            $('#paymentDetailsTab').css('display', 'block');
        }
    } else {
        $(".neftdetails").removeAttr('disabled', 'disabled');
    }

    salesSlider();
}

function setValue(selector, value) {
    if (value != null && value !== '') {
        $(selector).val(value);
    } else {
        $(selector).val('');
    }
}

function salesSlider() {
    // alert ("Test 123 NEW 123");
    var slider = new Slider("#ownContro", {
        ticks: [0, 1000000, 5000000, 10000000, 15000000, 20000000],
        ticks_labels: ['0', '10L', '50L', '1Cr', '1.5Cr', '2Cr'],
        ticks_positions: [0, 20, 40, 60, 80, 100],
        tooltip: 'always',
        step: 100000,
        value: $('#contributionReceipt_val').val(),
        formatter: function (value) {
            if (value >= 10000000)
                value = (value / 10000000).toFixed(2) + ' Cr';
            else if (value >= 100000)
                value = (value / 100000).toFixed(2) + ' Lac';
            else if (value >= 1000)
                value = (value / 1000).toFixed(2) + ' K';
            return value;
        }
    });

    var slider = new Slider(
        "#loanAlig",
        {
            ticks: [0, 2000000, 10000000, 20000000, 30000000, 40000000,
                50000000],
            ticks_labels: ['0', '20L', '1Cr', '2Cr', '3Cr', '4Cr', '5Cr'],
            // ticks_positions: [0, 20, 40, 60, 80, 100],
            ticks_positions: [0, 16.666, 33.33, 50, 66.666, 83.333, 100],
            // ticks_snap_bounds: 60,
            tooltip: 'always',
            step: 100000,
            value: $("#loanEligibility_val").val(),
            formatter: function (value) {

                /*
                 * var x=value; x=x.toString(); var lastThree =
                 * x.substring(x.length-3); var otherNumbers =
                 * x.substring(0,x.length-3); if(otherNumbers != '')
                 * lastThree = ',' + lastThree; var res =
                 * otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") +
                 * lastThree;
                 */

                if (value >= 10000000)
                    value = (value / 10000000).toFixed(2) + ' Cr';
                else if (value >= 100000)
                    value = (value / 100000).toFixed(2) + ' Lac';
                else if (value >= 1000)
                    value = (value / 1000).toFixed(2) + ' K';

                // return val;

                return value;
            }

        });
}

function loadContactReport(contact) {
    if (!isEmpty(contact) && !isEmpty(contact.contactReport)) {
        var contactReportId = contact.contactReport == null ? ''
            : contact.contactReport.contactReportId;
        $('.contactReportId').val(contactReportId);
        $('input.customerGender[value="' + contact.contactReport.gender + '"]')
            .trigger('click');
        $(
            'input.customerClassification[value="'
            + contact.contactReport.customerClassification + '"]')
            .trigger('click');
        $("#ethnicity").val(contact.contactReport.ethnicity);
        $('#currentResidence').val(contact.contactReport.currentResidenceType);
        $('#currentResidenceOwnership').val(
            contact.contactReport.currentResidenceOwnership);
        $('#occupation').val(contact.contactReport.occupation);

        $('#officeCity').val(contact.contactReport.officeCity);

        $('#officelat').val(contact.contactReport.officelat);
        $('#officelng').val(contact.contactReport.officelng);
        $('#reslat').val(contact.contactReport.reslat);
        $('#reslng').val(contact.contactReport.reslng);

        $('#officePinCode').val(contact.contactReport.officePincode);
        $('#officeAddress').val(contact.contactReport.officeAddress);
        $('#ageGroup').val(contact.contactReport.ageGroup);
        $('#employmentStatus').val(contact.contactReport.employmentStatus);
        $('#designationCustSales').val(contact.designation);

    }
}

function populateAddressInfo(enq, contact) {

    if (!isEmpty(enq)) {
        $('.enquiryId').val(enq.enquiryId);
        /* $('#budget').val(enq.budget); */
        /* $('#purpose').val(enq.purpose); */
        /* $('#requiredPossesionTimeLine').val(enq.requiredPossesionTimeLine); */
        if (!isEmpty(enq.contact)) {
            contact = enq.contact;
        } else if (!isEmpty(enq.contactId)) {
            contact = enq.contactId;
        }

    }

    if (!isEmpty(contact)) {
        /*
         * $('#currentResidence').val(contact.currentResidenceType);
         * $('input[name="currentOwnershipType"]').val(contact.currentOwnershipType);
         * $('#occupation').val(contact.occupation);
         */
        /* $('#officeLocality').val(contact.officeLocality); */
        $('#companyName').val(contact.companyName);
        /*
         * $('#designation').val(contact.designation);
         * $('#officeCity').val(contact.officeCity);
         * $('#officePinCode').val(contact.officePinCode);
         * $('#officeAddress').val(contact.companyLocality);
         */
        $('.contactId').val(contact.contactId);
        $('.contactId').removeAttr("disabled");
    }
}

function savebasicInfoResp(data) {
    debugger

    var enq = data.objectMap.EnquiryRequest;
    var contact = enq.contact;

    $(".enquiryId").removeAttr('disabled');
    $(".contactId").removeAttr('disabled');
    /* $('.enquirysfid').removeAttr('disabled'); */
    /* $('.enquirysfid').val(enq.sfid); */
    $(".enquiryId").val(enq.enquiryId);
    $(".contactId").val(contact.contactId);

    var enquiryReport = enq.enquiryReport;
    var contactReport = enq.contact.contactReport;
    $(".enquiryReportId").val(enquiryReport.enquiryReportId);
    $(".contactReportId").val(contactReport.contactReportId);

    if (data.success) {
        $("#mainPageLoad").hide();
        var hasParam = $('#hasParam').val();
        if (hasParam === "true") {
            var url = $("#contextPath").val();
            swal({
                title: "Done",
                text: "Thank You. Your token no. sent on your mobile number",
                icon: "success",
                type: "success",
                dangerMode: true,
            }).then(function (isConfirm) {
                if (isConfirm) {
                    // window.location.href=url+"/"+"success"+"?enquiryid="+enq.enquiryId+"&mobileno="+contact.mobileNo;
                }
            });
        } else {
            /* showMessage(data); */
            if (data.success) {
                // comment by A
                // switchToNextTab();
            }
        }
    } else {
        $("#mainPageLoad").hide();
        showMessage(data);
    }

}

function showMessage(data) {
    var respMessage = data.message;
    swal(respMessage);
}

function switchToNextTab() {
    $('.nav-tabs > .active').next('li').find('a').trigger('click');
    $(".commonErrorDiv").css('display', 'none');
}

function getExistingInfo() {
    debugger
    /* $("#mainPageLoad").show(); */

    var mobileNo = $('#mobileNo').val();
    if (mobileNo != null && mobileNo.length == 10) {

        var countryCode = $('#countryCode').val();
        /* var url=$("#contextPath").val(); */
        var resp = fetchData("getExistingRecords",
            countryCode + "/" + mobileNo, "GET");
        populateSearchEnquiry(resp, false);
    }
    // $('#mainPageLoad').hide();
    /*
     * populateBasicInfo(resp); populateRequirementInfo(resp);
     * populateAddressInfo(resp); populateOtherInfo(resp);
     */
}

function populateSearchEnquiry(resp, isSaleView) {
    debugger
    var enquiryList = resp.objectMap.enquiryList;
    var contact = resp.objectMap.contact;
    if (!isEmpty(enquiryList)) {
        /* $('#mainPageLoad').hide(); */
        if (isSaleView) {
            var allowPaymentStatus = enquiryList[0].isAllowCCPaymentGateway;
            var isallowCloneEnquiryTab = enquiryList[0].isallow_clone_enquiry;
            if (allowPaymentStatus != undefined && allowPaymentStatus != null) {
                if (allowPaymentStatus == "Y") {
                    $("#paymentReqRecordLi").show();
                } else {
                    $("#paymentReqRecordLi").hide();
                }
                // $("#isAllowPaymentStatus").val(allowPaymentStatus);
            } else {
                $("#paymentReqRecordLi").hide();
                // $("#isAllowPaymentStatus").val("");
            }
            if (isallowCloneEnquiryTab != undefined
                && isallowCloneEnquiryTab != null) {
                if (isallowCloneEnquiryTab == "Y") {
                    $("#cloneEnquiryAPILi").show();
                } else {
                    $("#cloneEnquiryAPILi").hide();
                }
                // $("#isAllowPaymentStatus").val(allowPaymentStatus);
            } else {
                $("#cloneEnquiryAPILi").hide();
                // $("#isAllowPaymentStatus").val("");
            }

            var enq = enquiryList[0];
            var contact = enq.contact;
            populateBasicInfo(enq, contact);
            populateAddressInfo(enq, contact);
        } else {
            populateEnquiryList(enquiryList);
        }
    } else if (!isEmpty(contact)) {
        $("#enquiryTable tbody").empty();
        $('.enquiryId').val("");
        $('.enquiryReportId').val("");
        $('.enquiryId').removeAttr("disabled");
        $('#channelPartnerName').val("");
        $('#channelPartnerSfid').val("");
        $('#channelPartnerId').val("");
        $('#brokerContact').val("");
        var hasParam = $('#hasParam').val();
        if (hasParam === "true") {
            var enquiryType = $("#hiddenEnquiryType").val();
            $("#isReferredByChannelPartnerRadio" + enquiryType)
                .trigger("click");
            hideEnquirySourceByEnquiryType(enquiryType, null)
        } else {
            $("#isReferredByChannelPartnerRadioCP").trigger("click");
            hideEnquirySourceByEnquiryType(null, null);
        }
        $('#walkInSource').val("");
        $('#walkInSourceDetail').val("");
        $('#otherChannelPartnerName').val("");
        $("#desiredUnitType0").trigger("click");
        populateBasicInfo(null, contact);
        populateAddressInfo(null, contact);
    } else {

        salesSlider();
        $('.enquiryId').val("");
        $('.enquiryReportId').val("");
        $('.contactReportId').val("");
        $('.enquiryId').removeAttr("disabled");
        $('#channelPartnerName').val("");
        $('#channelPartnerSfid').val("");
        $('#channelPartnerId').val("");
        $('#brokerContact').val("");
        var hasParam = $('#hasParam').val();
        if (hasParam === "true") {
            var enquiryType = $("#hiddenEnquiryType").val();
            $("#isReferredByChannelPartnerRadio" + enquiryType)
                .trigger("click");
            hideEnquirySourceByEnquiryType(enquiryType, null);
        } else {
            $("#isReferredByChannelPartnerRadioCP").trigger("click");
            hideEnquirySourceByEnquiryType(null, null);
        }
        /*
         * $('#isReferredByChannelPartnerInput').val("Partner");
         * $('label[labelName="isReferredByChannelPartner"][value="CP"]').trigger("click");
         */
        $('#walkInSource').val("");
        $('#walkInSourceDetail').val("");
        $('#otherChannelPartnerName').val("");
        /* $('input[name="desiredUnitType"][value="'+enq.desiredUnitType+'"]').trigger('click'); */
        $("#desiredUnitType0").trigger("click");
        $('.contactId').val("");
        $('.contactId').removeAttr("disabled");
        $('#firstName').val("");
        $('#lastName').val("");
        $('#email').val("");
        $('#dateOfBirth').val("");
        $('#ageGroup').val("");
        $('#industry').val("");
        $('#addressLine1').val("");
        $('#addressLine2').val("");
        $('#residentialState').val("");
        $('#residentialCountry').val("");
        $('#city').val("");
        $('#pinCode').val("");
        $('#locality').val("");
        $("#purpose").val("");
        $("#budget").val("");
        $("#carpetAreaRequirement").val("");
        $("#employmentStatus").val("");
        $('#designationCustSales').val("");
        $("#companyName").val("");
        $("#officeAddress").val("");
        $("#officeCity").val("");
        $("#officePinCode").val("");

        $('#officelat').val("");
        $('#officelng').val("");
        $('#reslat').val("");
        $('#reslng').val("");
    }

}

function populateEnquiry(event) {
    debugger
    event.preventDefault();
    /* $('#mainPageLoad').show(); */
    $('#multiEnq').modal('hide');
    var selectedEnq = $("input[name='enquiryRowId']:checked").val();
    var enq = enqArray["enquiry" + selectedEnq];
    var contact;
    var channelPartner = enq.channelPartner == null ? '' : enq.channelPartner;
    var brokerContact = enq.brokerContact == null ? '' : enq.brokerContact;
    if (!(isEmpty(enq.contact))) {
        contact = enq.contact;
    } else {
        contact = enq.contactId;
    }

    populateBasicInfo(enq, contact);
    populateAddressInfo(enq, contact);
    /*
     * if(!isEmpty(channelPartner) && !isEmpty(brokerContact) &&
     * enq.isReferredByChannelPartner==='Partner'){
     * $("#isReferredByChannelPartnerRadioCP").trigger("click"); }else
     * if(enq.isReferredByChannelPartner==='Direct' &&
     * !isEmpty(enq.walkInSource)){
     * $("#isReferredByChannelPartnerRadioD").trigger("click"); }else
     * if(enq.isReferredByChannelPartner==='Partner' &&
     * !isEmpty(enq.otherChannelPartner)){
     * $("#isReferredByChannelPartnerRadioO").trigger("click"); }
     */
    $("html, body").animate({
        scrollTop: 0
    }, "slow");
    $(".commonErrorDiv").css('display', 'none');
    // $('#mainPageLoad').hide();
}

function hideEnquirySourceByEnquiryType(enquiryTypeCode, enq) {
    if (!isEmpty(enquiryTypeCode)) {
        if (enquiryTypeCode == 'CP') {
            $(".hideDirectType").hide();
            $(".hideChannelPartnerType").show();
            $("#enquirySourceTextDiv").show();
        } else if (enquiryTypeCode == 'D') {
            $(".hideChannelPartnerType").hide();
            if ($("#isReferredByChannelPartnerInput").val() != "Direct") {
                isReferredChanged("D");
            }
            $(".hideDirectType").hide();/* $(".hideDirectType").show(); */
            $("#enquirySourceTextDiv").hide();
        } else if (enquiryTypeCode == 'O') {
            $(".hideDirectType").hide();
            $(".hideChannelPartnerType").show();
            $("#enquirySourceTextDiv").show();
        }
    } else if (!isEmpty(enq)) {
        var channelPartner = enq.channelPartner;
        var brokerContact = enq.brokerContact;
        if (!isEmpty(channelPartner) && !isEmpty(brokerContact)
            && enq.isReferredByChannelPartner === 'Partner') {
            $(".hideDirectType").hide();
            $(".hideChannelPartnerType").show();
            $("#enquirySourceTextDiv").show();
        } else if (enq.isReferredByChannelPartner === 'Direct'
            && !isEmpty(enq.walkInSource)) {
            $(".hideChannelPartnerType").hide();
            if ($("#isReferredByChannelPartnerInput").val() != "Direct") {
                isReferredChanged("D");
            }
            $(".hideDirectType").hide();/* $(".hideDirectType").show(); */
            $("#enquirySourceTextDiv").hide();
        } else if (enq.isReferredByChannelPartner === 'Partner'
            && !isEmpty(enq.otherChannelPartner)) {
            $(".hideDirectType").hide();
            $(".hideChannelPartnerType").show();
            $("#enquirySourceTextDiv").show();
        }
    } else {
        $(".hideChannelPartnerType").show();
        $(".hideDirectType").show();
        $("#enquirySourceTextDiv").show();
    }
}

function populateEnquiryList(enquiryList) {
    debugger
    var tr = "";

    $("#enquiryTable tbody").empty();
    $
        .each(
            enquiryList,
            function (idx, enquiry) {

                var enquiryDate = enquiry.dateOfEnquiry == null ? ''
                    : formatDate(enquiry.dateOfEnquiry);
                var enquiryId = enquiry.enquiryId == null ? ''
                    : enquiry.enquiryId;
                var type = enquiry.isReferredByChannelPartner == null ? ''
                    : enquiry.isReferredByChannelPartner;
                var status = enquiry.enquiryStatus == null ? ''
                    : enquiry.enquiryStatus;
                enqArray["enquiry" + enquiryId] = enquiry;

                tr = "<tr>"
                    + "<td class='col-sm-3'><input type='radio' name='enquiryRowId' value='"
                    + enquiryId + "'/></td>"
                    + "<td class='col-sm-3'>" + enquiryDate
                    + "</td>" + "<td class='col-sm-3'>" + enquiryId
                    + "</td>" + "<td class='col-sm-3'>" + type
                    + "</td>" + "<td class='col-sm-3'>" + status
                    + "</td>" + "<td class='col-sm-3'>" + ""
                    + "</td>" + "<td class='col-sm-3'>" + ""
                    + "</td>" + "</tr>";

                $("#enquiryTable tbody").append(tr);
            });
    /* $('#multiEnq').modal('show'); */
    $('#multiEnq').modal({
        backdrop: 'static',
        keyboard: false
    })
}

function isReferredChanged(cpHS) {
    $("div.sourceCol").hide();
    $("#isReferredByChannelPartner" + cpHS).show();
    $(".isReferredByChannelPartner" + cpHS).removeAttr("disabled");
    $("#isReferredByChannelPartnerRadio" + cpHS).prop("checked", true);
    var propVal = $("#isReferredByChannelPartnerRadio" + cpHS)
        .attr("propValue");
    $("#isReferredByChannelPartnerInput").val(propVal);
    if (cpHS == 'CP') {
        $("#isReferredByChannelPartnerRadioD").prop("checked", false);
        $("#isReferredByChannelPartnerRadioO").prop("checked", false);
        $(".isReferredByChannelPartnerD").attr("disabled", "disabled");
        $(".isReferredByChannelPartnerO").attr("disabled", "disabled");
        /*
         * $(".hideDirectType").hide(); $(".hideChannelPartnerType").show();
         */
    } else if (cpHS == 'D') {
        $("#isReferredByChannelPartnerRadioCP").prop("checked", false);
        $("#isReferredByChannelPartnerRadioO").prop("checked", false);

        $(".isReferredByChannelPartnerCP").attr("disabled", "disabled");
        $(".isReferredByChannelPartnerO").attr("disabled", "disabled");
        /*
         * $(".hideChannelPartnerType").hide(); $(".hideDirectType").show();
         */
    } else if (cpHS == 'O') {
        $("#isReferredByChannelPartnerRadioD").prop("checked", false);
        $("#isReferredByChannelPartnerRadioCP").prop("checked", false);

        $(".isReferredByChannelPartnerD").attr("disabled", "disabled");
        $(".isReferredByChannelPartnerCP").attr("disabled", "disabled");
        /*
         * $(".hideDirectType").hide(); $(".hideChannelPartnerType").show();
         */
    }
}

/* END Auto fill address */
function getChannelPartners(event, el) {
    event.preventDefault();
    $("#brokerContact").empty();
    var text = $(el).val();
    if (text.length >= 3) {
        fetchAsyncData("getChannelPartnerList", text, "GET",
            "loadChannelPartners");
    } else if (text.length == 0) {
        channelPartnerArray = [];
    }
    /*
     * if(text.length>=3){
     *
     * var resp=fetchData("getChannelPartnerList",text,"GET"); req=resp; var
     * partnerList=resp.objectMap.channelPartnerList;
     * channelPartnerArray=partnerList; refreshChannelPartnerList();
     */
}

function loadChannelPartners(resp) {
    var partnerList = resp.objectMap.channelPartnerList;
    /* alert(partnerList.length); */
    channelPartnerArray = partnerList;
    refreshChannelPartnerList();
}

function refreshChannelPartnerList() {
    $("#channelPartnerName").autocomplete({
        source: function (request, response) {
            // data :: JSON list defined
            response($.map(channelPartnerArray, function (value, key) {
                return {
                    label: value.name,
                    value: value.sfid,
                    attr: value.channelPartnerId
                }
            }));
        },
        select: function (event, el) {
            event.preventDefault();
            /* fetchAsyncData("getBrokerContactByCPSfid",el.item.value,"GET","loadBrokerContacts"); */
            $("#channelPartnerName").val(el.item.label);
            $("#channelPartnerSfid").val(el.item.value);
            $("#channelPartnerId").val(el.item.attr);
            loadBrokerContacts();
            return false;
        }
    });
}

function loadBrokerContacts() {
    var channelPartner = $("#channelPartnerSfid").val();
    var resp = fetchData("getBrokerContactByCPSfid", channelPartner, "GET");
    var list = resp.objectMap.brokerList;
    var id = "brokerContact";
    var firstName = '';
    var lastName = '';
    $("#" + id).empty();
    $("#" + id).append("<option value=''></option>");
    $.each(list, function (index, object) {
        debugger
        firstName = object.firstName == null ? '' : object.firstName;
        lastName = object.lastName == null ? '' : object.lastName;
        $("#" + id).append(
            "<option value='" + object.sfid + "' id='brkCont" + object.sfid
            + "' idVal='" + object.contactId + "'>" + firstName
            + " " + lastName + " </option>");
    });

}

function brokerContactChanged(event, el) {
    var val = $(el).val();
    var brkContId = $("#brkCont" + val).attr('idVal');
    $("#brokerContactId").val(brkContId);
}

function generateKYCLinkViaOffer(event, el, isEOI, offersfid, tdsPaidBy) {
    var eoiStatus = "";
    var kycStatus = "";
    /* Start - Added By Satheesh Kyahtam */
    $.post(pageContext + "getKYCStatus", {
        "enquiryName": $("#enquiry_name").val(),
        "projectid": $('#projectId').val()
    }, function (data) {

    }).done(function (data) {
        var obj = JSON.parse(data);
        if (obj != null) {
            eoiStatus = obj.iseoi;
            kycStatus = obj.issubmitted
        }
    });
    /*
     * END - Added By Satheesh Kyahtam 23-03-2023
     */
    var userid = "";
    var enqId = $('#enquirysfid').val();
    if ($("#userid").val() == '')
        userid = 0;
    else
        userid = $("#userid").val();
    var mobile = $('#mobileNo').val();

    // if(IS_NEW_KYC == "Y"){
    if (eoiStatus == "Y") {
        $.get("/kycuat/updateOffersfid-kycform-table/" + offersfid + "/"
            + $("#enquiry_name").val() + "/" + $('#projectId').val(),
            function (data) {

            });
    } else {
        var projectName = $('#projectName').val();
        if (projectName == undefined || projectName == null || projectName == '') {
            projectName = $('#projectname').val();
        }
        var formDataInsert = new FormData();
        formDataInsert.append("mobilestr", mobile);
        formDataInsert.append("projectid", $("#projectid").val());
        formDataInsert.append("projectname", projectName);
        formDataInsert.append("enqid", enqId);
        formDataInsert.append("enquirysfid", $('#enquirysfid').val());
        formDataInsert.append("emailid", $('#useremailID').val());
        formDataInsert.append("isEOI", isEOI);
        formDataInsert.append("userid", userid);
        formDataInsert.append("offersfid", offersfid);
        formDataInsert.append("tdspaidby", tdsPaidBy);
        formDataInsert.append("contactsfid", $('#primarycontactsfid').val());
        formDataInsert.append("applicantname", $('#hdrCustomerName').val());
        formDataInsert.append("phone_number", mobile);
        $.ajax({
            url: '/kycuat/insert-kyc-data-on-eoi-offer',
            /* data: sendingData, */
            type: 'POST',
            data: formDataInsert,
            crossDomain: true,
            dataType: "json",
            contentType: false,
            processData: false,
            success: function (data) {
                debugger

                $("#mainPageLoad").hide();
            },
            beforeSend: function () {
                $("#mainPageLoad").show();
            },
            error: function (e) {
                // alert(e);
                $("#mainPageLoad").hide();
            }
        });
    }
    // }

    /*
     * else{ if(kycStatus!="Y") { $.ajax({ url:
     * '/kycform/sendKYCLinkAfterOffer?mobilestr='+mobile+"&projectid="+$("#projectid").val()+"&projectname="+$('#projectName').val()+"&enqid="+enqId+"&emailid="+$('#useremailID').val()+"&isEOI="+isEOI+"&userid="+userid+"&offersfid="+offersfid+"&tdspaidby="+tdsPaidBy+"",
     * type: 'POST', success: function(data) { debugger
     *
     * $("#mainPageLoad").hide(); }, beforeSend : function() {
     * $("#mainPageLoad").show(); }, error: function(e) {
     * $("#mainPageLoad").hide(); } }); } }
     */
}

function updateTDSEOIForm(enqId, tds) {
    $.ajax({

        url: '/kycform/updateTDSEOIForm?enqid=' + enqId + "&tdsPaidBy=" + tds
            + "",
        /* data: sendingData, */
        type: 'POST',
        success: function (data) {

            $("#mainPageLoad").hide();
        },
        beforeSend: function () {
            $("#mainPageLoad").show();
        },
        error: function (e) {
            alert(e);
            $("#mainPageLoad").hide();
        }
    });
}

function generateEOI(event, el) {
    if ($('#followtype').is('[readonly]')) {
        $('#paymentDetailsTab').css('display', 'block');
        $('#paymentDetailsTab a[href="#tab3"]').trigger('click');

    } else {
        saveAddressInfoEOI(event, el);
        getDealDone();
    }
}

/*
 * function populateRequirementInfo(data){ if(!isEmpty(data)){ var
 * enq=data.objectMap.enquiry; var contact;
 *
 * if(!isEmpty(enq)){
 *
 * contact=enq.contact; }else{ contact=data.objectMap.contact; }
 *
 * if(!isEmpty(contact)){ $('.contactId').val(contact.contactId); } } }
 *
 * function populateOtherInfo(data){ if(!isEmpty(data)){ var
 * enq=data.objectMap.enquiry; var contact; if(!isEmpty(enq)){
 * $('.enquiryId').val(enq.enquiryId); contact=enq.contact; }else{
 * contact=data.objectMap.contact; }
 *
 * if(!isEmpty(contact)){ } } }
 */

// $(document).ready(function(){
// /* DOB date picker */
// $(".ip-de").AnyPicker({
// mode: "datetime",
// //minValue: new Date(),
// dateTimeFormat: "MMM yyyy",
// //maxValue: new Date("2031-01-01"),
// //maxValue: new Date("2019-01-01"),
// //maxValue: new Date("2031-01-01"),
//
// minValue: new Date(2019, 01),
// maxValue: new Date(2030, 01)
//
//
// });
// /* END DOB date picker */
// });
/* Auto fill address */
/*
 * var autocomplete = {}; var autocompletesWraps = ['address', 'address2']; var
 * address_form = {xyz:'', street_number: 'long_name', route: 'long_name',
 * sublocality_level_1:'long_name', sublocality_level_2:'long_name',
 * sublocality_level_3:'long_name', locality:
 * 'long_name',country:'long_name',administrative_area_level_1: 'long_name',
 * administrative_area_level_2: 'long_name', postal_code: 'short_name' };
 *
 * function initialize() { $.each(autocompletesWraps, function(index, name) {
 * if($('#'+name).length == 0) { return; }
 *
 * autocomplete[name] = new google.maps.places.Autocomplete($('#'+name+'
 * .autocomplete')[0], { types: ['geocode','establishment'] });
 *
 * //var subLocNew = '';
 *
 * google.maps.event.addListener(autocomplete[name], 'place_changed', function() {
 *
 * var place = autocomplete[name].getPlace(); var form = eval(name+'_form');
 *
 * for (var component in form) {
 *
 * //subLocNew +
 *
 * if (component == 'street_number'){ alert ("Test ::: " + subLocNew +
 * component); }
 *
 *
 * //console.log ($('#'+name+' .'+component).val(''));
 *
 * if (component == 'xyz'){ alert ("place.name ::: " + place.name); }
 *
 *
 *
 *
 * $('#'+name+' .'+component).val(''); $('#'+name+'
 * .'+component).attr('disabled', false); $('#'+name+'
 * .'+component).addClass('hasVal'); }
 *
 * $('#'+name+ ' .autocomplete').val('');
 *
 * $('#'+name+ ' .autocomplete').val(place.name);
 *
 * for (var i = 0; i < place.address_components.length; i++) { var addressType =
 * place.address_components[i].types[0]; if (typeof form[addressType] !==
 * 'undefined') {
 *
 * if (addressType == "route"){ //subLocNew +
 * place.address_components[i][form[addressType]];
 *
 * $('#'+name+ ' .autocomplete').val(',
 * '+place.address_components[i][form[addressType]]);
 *
 * //$('#comboAdd').append(place.address_components[i][form[addressType]] +
 * ','); } if (addressType == "sublocality_level_2"){ //subLocNew +
 * place.address_components[i][form[addressType]];
 *
 *
 * $('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+',
 * '+place.address_components[i][form[addressType]]);
 *
 *
 * //$('#comboAdd').append(place.address_components[i][form[addressType]] +
 * ','); } if (addressType == "sublocality_level_3"){
 *
 *
 * $('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+',
 * '+place.address_components[i][form[addressType]]);
 *
 * //$('#comboAdd').append(place.address_components[i][form[addressType]] +
 * ','); } if (addressType == "sublocality_level_1"){ $('#'+name+ '
 * .autocomplete').val($('#'+name+ ' .autocomplete').val()+',
 * '+place.address_components[i][form[addressType]]); }
 *
 *
 *
 *
 * var val = place.address_components[i][form[addressType]]; $('#' +name+
 * '.'+addressType).val(val);
 *
 *
 *
 * var val = place.address_components[i][form[addressType]]; $('#'+name+'
 * .'+addressType).val(val); //console.log (val); } } }); }); }
 */

var autocomplete = {};
var autocompletesWraps = ['address', 'address2'];

var address_form = {
    xyz: '',
    street_number: 'long_name',
    route: 'long_name',
    sublocality_level_1: 'long_name',
    sublocality_level_2: 'long_name',
    sublocality_level_3: 'long_name',
    locality: 'long_name',
    country: 'long_name',
    administrative_area_level_1: 'long_name',
    administrative_area_level_2: 'long_name',
    postal_code: 'short_name'
};
var address2_form = {
    xyz: '',
    street_number: 'long_name',
    route: 'long_name',
    sublocality_level_1: 'long_name',
    sublocality_level_2: 'long_name',
    sublocality_level_3: 'long_name',
    locality: 'long_name',
    country: 'long_name',
    administrative_area_level_1: 'long_name',
    administrative_area_level_2: 'long_name',
    postal_code: 'short_name'
};

function initialize() {
    $
        .each(
            autocompletesWraps,
            function (index, name) {

                if ($('#' + name).length == 0) {
                    return;
                }

                autocomplete[name] = new google.maps.places.Autocomplete(
                    $('#' + name + ' .autocomplete')[0], {
                        types: ['geocode', 'establishment']
                    });

                google.maps.event
                    .addListener(
                        autocomplete[name],
                        'place_changed',
                        function () {

                            var place = autocomplete[name]
                                .getPlace();
                            var form = eval(name + '_form');

                            if (name == "address") {
                                $('#reslat').val("");
                                $('#reslng').val("");

                                $('#reslat').val(
                                    place.geometry.location
                                        .lat());
                                $('#reslng').val(
                                    place.geometry.location
                                        .lng());
                            } else if (name == "address2") {
                                $('#officelat').val("");
                                $('#officelng').val("");

                                $('#officelat').val(
                                    place.geometry.location
                                        .lat());
                                $('#officelng').val(
                                    place.geometry.location
                                        .lng());
                            }

                            for (var component in form) {

                                $('#' + name + ' .' + component)
                                    .val('');
                                $('#' + name + ' .' + component)
                                    .attr('disabled', false);
                                $('#' + name + ' .' + component)
                                    .addClass('hasVal');
                            }

                            $('#' + name + ' .autocomplete')
                                .val('');

                            $('#' + name + ' .autocomplete')
                                .val(place.name);

                            /* New code */
                            var placeVar = '';
                            var routeVar = '';
                            var sublocality_level_2Var = '';
                            var sublocality_level_3Var = '';
                            var sublocality_level_1Var = '';

                            var street_numberVar = '';
                            var neighborhoodVar = '';
                            /* END New Code */

                            for (var i = 0; i < place.address_components.length; i++) {
                                var addressType = place.address_components[i].types[0];

                                if (typeof form[addressType] !== 'undefined') {
                                    placeVar = place.name;

                                    if (addressType == "route") {
                                        routeVar = place.address_components[i][form[addressType]];
                                        if (neighborhoodVar != routeVar
                                            && street_numberVar != routeVar
                                            && placeVar != routeVar
                                            && sublocality_level_2Var != routeVar
                                            && sublocality_level_3Var != routeVar
                                            && sublocality_level_1Var != routeVar) {
                                            $(
                                                '#'
                                                + name
                                                + ' .autocomplete')
                                                .val(
                                                    $(
                                                        '#'
                                                        + name
                                                        + ' .autocomplete')
                                                        .val()
                                                    + ', '
                                                    + place.address_components[i][form[addressType]]);
                                        }
                                    }

                                    if (addressType == "sublocality_level_2") {
                                        sublocality_level_2Var = place.address_components[i][form[addressType]];
                                        if (neighborhoodVar != sublocality_level_2Var
                                            && street_numberVar != sublocality_level_2Var
                                            && routeVar != sublocality_level_2Var
                                            && placeVar != sublocality_level_2Var
                                            && sublocality_level_3Var != sublocality_level_2Var
                                            && sublocality_level_1Var != sublocality_level_2Var) {
                                            $(
                                                '#'
                                                + name
                                                + ' .autocomplete')
                                                .val(
                                                    $(
                                                        '#'
                                                        + name
                                                        + ' .autocomplete')
                                                        .val()
                                                    + ', '
                                                    + place.address_components[i][form[addressType]]);
                                        }
                                    }

                                    if (addressType == "sublocality_level_3") {
                                        sublocality_level_3Var = place.address_components[i][form[addressType]];
                                        if (neighborhoodVar != sublocality_level_3Var
                                            && street_numberVar != sublocality_level_3Var
                                            && routeVar != sublocality_level_3Var
                                            && placeVar != sublocality_level_3Var
                                            && sublocality_level_2Var != sublocality_level_3Var
                                            && sublocality_level_1Var != sublocality_level_3Var) {
                                            $(
                                                '#'
                                                + name
                                                + ' .autocomplete')
                                                .val(
                                                    $(
                                                        '#'
                                                        + name
                                                        + ' .autocomplete')
                                                        .val()
                                                    + ', '
                                                    + place.address_components[i][form[addressType]]);
                                        }
                                    }

                                    if (addressType == "sublocality_level_1") {
                                        sublocality_level_1Var = place.address_components[i][form[addressType]];
                                        if (neighborhoodVar != sublocality_level_1Var
                                            && street_numberVar != sublocality_level_1Var
                                            && routeVar != sublocality_level_1Var
                                            && placeVar != sublocality_level_1Var
                                            && sublocality_level_2Var != sublocality_level_1Var
                                            && sublocality_level_3Var != sublocality_level_1Var) {
                                            $(
                                                '#'
                                                + name
                                                + ' .autocomplete')
                                                .val(
                                                    $(
                                                        '#'
                                                        + name
                                                        + ' .autocomplete')
                                                        .val()
                                                    + ', '
                                                    + place.address_components[i][form[addressType]]);
                                        }
                                    }

                                    if (addressType == "street_number") {
                                        street_numberVar = place.address_components[i][form[addressType]];
                                        if (neighborhoodVar != street_numberVar
                                            && routeVar != street_numberVar
                                            && placeVar != street_numberVar
                                            && sublocality_level_1Var != street_numberVar
                                            && sublocality_level_2Var != street_numberVar
                                            && sublocality_level_3Var != street_numberVar) {
                                            $(
                                                '#'
                                                + name
                                                + ' .autocomplete')
                                                .val(
                                                    $(
                                                        '#'
                                                        + name
                                                        + ' .autocomplete')
                                                        .val()
                                                    + ', '
                                                    + place.address_components[i][form[addressType]]);
                                        }
                                    }

                                    if (addressType == "neighborhood") {
                                        neighborhoodVar = place.address_components[i][form[addressType]];
                                        if (street_numberVar != neighborhoodVar
                                            && routeVar != neighborhoodVar
                                            && placeVar != neighborhoodVar
                                            && sublocality_level_1Var != neighborhoodVar
                                            && sublocality_level_2Var != neighborhoodVar
                                            && sublocality_level_3Var != neighborhoodVar) {
                                            $(
                                                '#'
                                                + name
                                                + ' .autocomplete')
                                                .val(
                                                    $(
                                                        '#'
                                                        + name
                                                        + ' .autocomplete')
                                                        .val()
                                                    + ', '
                                                    + place.address_components[i][form[addressType]]);
                                        }
                                    }

                                    var val = place.address_components[i][form[addressType]];
                                    $(
                                        '#'
                                        + name
                                        + '.'
                                        + addressType)
                                        .val(val);

                                    var val = place.address_components[i][form[addressType]];
                                    $(
                                        '#'
                                        + name
                                        + ' .'
                                        + addressType)
                                        .val(val);

                                    /*
                                     * Added by Satheesh Kyatham
                                     * Task : Pincode field
                                     * Mandatory whenever
                                     * select/enter the india's
                                     * location Date :
                                     * 28-07-2022
                                     */
                                    if (addressType == "country") {
                                        if (place.address_components[i][form[addressType]] === "India") {
                                            $('.pincode_strng')
                                                .show();
                                            $('#pinCode')
                                                .addClass(
                                                    'requiredField');
                                        } else {
                                            $('.pincode_strng')
                                                .hide();
                                            $('#pinCode')
                                                .removeClass(
                                                    "requiredField");
                                            $('#pinCode')
                                                .removeClass(
                                                    "errorinput");

                                        }
                                    }
                                }
                            }
                        });
            });
}

function closingManagerList() {
    var url = $("#contextPath").val();
    window.location.href = url + "/assignedusers?userId=" + $("#userid").val()
        + "&projectid=" + $("#projectid").val() + "&projectname="
        + $("#projectname").val();
}

function getEnqDtlFromSFDCAPI() {
    $('#enquiryOldComment').html("");
    $.post(pageContext + "getEnquiryDetails", {
        "enqSFID": $('#enquirysfid').val()
    }, function (data) {

    }).done(function (data) {
        if (data != null && data != "") {
            $('#enquiryOldComment').html(data);
        } else {
            $('#enquiryOldComment').html("No record found");
        }
    }).fail(function (xhr, status, error) {

    });

}

function getClosingManagersList(sourcing_email, closing_email,
                                sourcing_verticle, closing_verticle, site_head, referralSM, lrManager) {
    $("#sourcingManagerId").empty();
    $("#closingManagerId").empty();
    $("#sourcingVerticleId").empty();
    $("#closingVerticleHeadId").empty();
    $("#siteHeadId").empty();
    $("#referralSalesMId").empty();
    $("#lrManagersId").empty();

    var urlGetUsers = "getUserProjectMapping?projectid="
        + $('#projectid').val();
    var j = 0;
    var k = 0, l = 0, m = 0, n = 0;
    var optionForClosingManagers = "";
    var optionForClosingManagersDataNew = "";
    var optionSourcingVerticleData = "";
    var optionClosingVerticleData = "";
    var optionSiteHeadData = "";
    var optionReferralSMData = "";
    var lrManagersData = "";
    $
        .getJSON(
            urlGetUsers,
            function (data) {// noclosingmanager@godrejproperties.com
                // ClosingManagersList
                optionForClosingManagers = "<option value=''>Select User</option>";
                if (sourcing_email == "nosourcingcip@godrejproperties.com")
                    optionForClosingManagers = optionForClosingManagers
                        + "<option value='nosourcingcip@godrejproperties.com' selected>No Sourcing Manager</option>";
                else
                    optionForClosingManagers = optionForClosingManagers
                        + "<option value='nosourcingcip@godrejproperties.com'>No Sourcing Manager</option>";
                $
                    .each(
                        data,
                        function (index, value) {
                            if (sourcing_email == value.emailid) {
                                optionForClosingManagers = optionForClosingManagers
                                    + "<option value="
                                    + value.emailid
                                    + " selected>"
                                    + value.user_name
                                    + "</option>";
                            } else if (sourcing_m_email == value.emailid) {
                                optionForClosingManagers = optionForClosingManagers
                                    + "<option value="
                                    + value.emailid
                                    + " selected>"
                                    + value.user_name
                                    + "</option>";
                            } else
                                optionForClosingManagers = optionForClosingManagers
                                    + "<option value="
                                    + value.emailid
                                    + ">"
                                    + value.user_name
                                    + "</option>";
                            j = j + 1
                        });

                // AllClosingManagersDataNew
                optionForClosingManagersDataNew = "<option value=''>Select Closing Manager</option>";
                if (closing_email == "noclosingmanager@godrejproperties.com")
                    optionForClosingManagersDataNew = optionForClosingManagersDataNew
                        + "<option value='noclosingmanager@godrejproperties.com' selected>No Closing Manager</option>";
                else
                    optionForClosingManagersDataNew = optionForClosingManagersDataNew
                        + "<option value='noclosingmanager@godrejproperties.com'>No Closing Manager</option>";
                $
                    .each(
                        data,
                        function (index, value) {
                            if (closing_email == value.emailid) {
                                optionForClosingManagersDataNew = optionForClosingManagersDataNew
                                    + "<option value="
                                    + value.emailid
                                    + " selected>"
                                    + value.user_name
                                    + "</option>";
                            } else
                                optionForClosingManagersDataNew = optionForClosingManagersDataNew
                                    + "<option value="
                                    + value.emailid
                                    + ">"
                                    + value.user_name
                                    + "</option>";
                            k = k + 1
                        });

                // GetSourcingVerticleData
                optionSourcingVerticleData = "<option value=''>Select Sourcing Verticle</option>";

                // Added by A
                if (sourcing_verticle == "nosourcingverticalclusterhead@godrejproperties.com"
                    || sourcing_verticle == "nosourcingverticalclusterhead@godrejproperties.com") {
                    optionSourcingVerticleData = optionSourcingVerticleData
                        + "<option value='nosourcingverticalclusterhead@godrejproperties.com' selected>No Sourcing Vertical/ Cluster Head</option>";
                } else {
                    optionSourcingVerticleData = optionSourcingVerticleData
                        + "<option value='nosourcingverticalclusterhead@godrejproperties.com'>No Sourcing Vertical/ Cluster Head</option>";
                }
                // Added by A

                $
                    .each(
                        data,
                        function (index, value) {
                            if (sourcing_verticle == value.emailid) {
                                optionSourcingVerticleData = optionSourcingVerticleData
                                    + "<option value="
                                    + value.emailid
                                    + " selected>"
                                    + value.user_name
                                    + "</option>";
                            } else if (vertical_head_email == value.emailid) {
                                optionSourcingVerticleData = optionSourcingVerticleData
                                    + "<option value="
                                    + value.emailid
                                    + " selected>"
                                    + value.user_name
                                    + "</option>";
                            } else
                                optionSourcingVerticleData = optionSourcingVerticleData
                                    + "<option value="
                                    + value.emailid
                                    + ">"
                                    + value.user_name
                                    + "</option>";
                            l = l + 1
                        });

                // GetClosingVerticleData
                optionClosingVerticleData = "<option value=''>Select Closing Verticle</option>";

                // Added by A
                if (closing_verticle == "noclosingverticalclusterhead@godrejproperties.com")
                    optionClosingVerticleData = optionClosingVerticleData
                        + "<option value='noclosingverticalclusterhead@godrejproperties.com' selected>No Closing Vertical/ Cluster Head</option>";
                else
                    optionClosingVerticleData = optionClosingVerticleData
                        + "<option value='noclosingverticalclusterhead@godrejproperties.com'>No Closing Vertical/ Cluster Head</option>";
                // END Added by A

                $
                    .each(
                        data,
                        function (index, value) {
                            if (closing_verticle == value.emailid) {
                                optionClosingVerticleData = optionClosingVerticleData
                                    + "<option value="
                                    + value.emailid
                                    + " selected>"
                                    + value.user_name
                                    + "</option>";
                            } else
                                optionClosingVerticleData = optionClosingVerticleData
                                    + "<option value="
                                    + value.emailid
                                    + ">"
                                    + value.user_name
                                    + "</option>";
                            m = m + 1
                        });

                // GetSiteHeadData
                optionSiteHeadData = "<option value=''>Select Site Head</option>";
                $.each(data, function (index, value) {
                    if (site_head == value.emailid) {
                        optionSiteHeadData = optionSiteHeadData
                            + "<option value=" + value.emailid
                            + " selected>" + value.user_name
                            + "</option>";
                    } else
                        optionSiteHeadData = optionSiteHeadData
                            + "<option value=" + value.emailid
                            + ">" + value.user_name + "</option>";
                    n = n + 1
                });
                // alert($("#walkInSource").val())
                // alert($("#walkinsourceID").val())
                // referral_sm_Div
                // GetReferralSM
                if ($("#walkinsourceID").val() == "Referral")
                    $("#referral_sm_Div").show();
                else
                    $("#referral_sm_Div").hide();
                optionReferralSMData = "<option value=''>Select Referral Manager</option>";
                $.each(data, function (index, value) {
                    if (referralSM == value.emailid) {
                        optionReferralSMData = optionReferralSMData
                            + "<option value=" + value.emailid
                            + " selected>" + value.user_name
                            + "</option>";
                    } else
                        optionReferralSMData = optionReferralSMData
                            + "<option value=" + value.emailid
                            + ">" + value.user_name + "</option>";
                    n = n + 1
                });
                lrManagersData = "<option value=''>Select L&R Manager</option>";
                $.each(data, function (index, value) {
                    if (lrManager == value.emailid) {
                        lrManagersData = lrManagersData
                            + "<option value=" + value.emailid
                            + " selected>" + value.user_name
                            + "</option>";
                    } else
                        lrManagersData = lrManagersData
                            + "<option value=" + value.emailid
                            + ">" + value.user_name + "</option>";
                    n = n + 1
                });

            }).done(function () {
        $("#sourcingManagerId").append(optionForClosingManagers);
        $("#closingManagerId").append(optionForClosingManagersDataNew);
        $("#sourcingVerticleId").append(optionSourcingVerticleData);
        $("#closingVerticleHeadId").append(optionClosingVerticleData);
        $("#siteHeadId").append(optionSiteHeadData);
        $("#referralSalesMId").append(optionReferralSMData);
        $("#lrManagersId").append(lrManagersData);
    });
}

/*
 * function getAllClosingManagersDataNew(inputVal) {
 * $("#closingManagerId").empty(); var urlGetUsers =
 * "getUserProjectMapping?projectid="+$('#projectid').val(); var j = 0 var
 * option=""; $.getJSON(urlGetUsers, function (data)
 * {//noclosingmanager@godrejproperties.com option = "<option value=''>Select
 * Closing Manager</option>";
 * if(inputVal=="noclosingmanager@godrejproperties.com") option = option+"<option
 * value='noclosingmanager@godrejproperties.com' selected>No Closing Manager</option>";
 * else option = option+"<option
 * value='noclosingmanager@godrejproperties.com'>No Closing Manager</option>";
 * $.each(data, function (index, value) { if(inputVal==value.emailid) { option =
 * option+"<option value="+value.emailid+" selected>"+value.user_name+"</option>"; }
 * else option = option+"<option value="+value.emailid+">"+value.user_name+"</option>";
 * j = j+1 }); }).done(function() { $("#closingManagerId").append(option); }); }
 */

function getClosingTeamLeadManagersList(inputVal) {
    var urlGetUsers = "getUserProjectMappingCT?projectid="
        + $('#projectid').val();
    var j = 0
    var option = "";
    $
        .getJSON(
            urlGetUsers,
            function (data) {
                option = "<option value=''>Select User</option>";
                /*
                 * if(inputVal=="nosourcingcip@godrejproperties.com")
                 * option = option+"<option
                 * value='nosourcingcip@godrejproperties.com'
                 * selected>No Sourcing Manager</option>"; else option =
                 * option+"<option
                 * value='nosourcingcip@godrejproperties.com'>No
                 * Sourcing Manager</option>";
                 */
                if (inputVal == "noclosingtl@gpl.com")
                    option = option
                        + "<option value='noclosingtl@gpl.com' selected>No Closing TL</option>";
                else
                    option = option
                        + "<option value='noclosingtl@gpl.com'>No Closing TL</option>";
                $.each(data, function (index, value) {
                    if (inputVal == value.emailid) {
                        option = option + "<option value="
                            + value.emailid + " selected>"
                            + value.user_name + "</option>";
                    } else
                        option = option + "<option value="
                            + value.emailid + ">" + value.user_name
                            + "</option>";
                    j = j + 1
                });
            }).done(function () {
        $("#closingTeamLeadId").append(option);
    });
}

function getSourcingTeamLeadManagersList(inputVal) {

    var urlGetUsers = "getUserProjectMappingST?projectid="
        + $('#projectid').val();
    var j = 0
    var option = "";
    $
        .getJSON(
            urlGetUsers,
            function (data) {
                option = "<option value=''>Select User</option>";
                /*
                 * if(inputVal=="nosourcingcip@godrejproperties.com")
                 * option = option+"<option
                 * value='nosourcingcip@godrejproperties.com'
                 * selected>No Sourcing Manager</option>"; else option =
                 * option+"<option
                 * value='nosourcingcip@godrejproperties.com'>No
                 * Sourcing Manager</option>";
                 */
                if (inputVal == "nosourcingtl@gpl.com")
                    option = option
                        + "<option value='nosourcingtl@gpl.com' selected>No Sourcing TL</option>";
                else
                    option = option
                        + "<option value='nosourcingtl@gpl.com'>No Sourcing TL</option>";
                $.each(data, function (index, value) {
                    if (inputVal == value.emailid) {
                        option = option + "<option value="
                            + value.emailid + " selected>"
                            + value.user_name + "</option>";
                    } else if (sourcing_tl_email == value.emailid) {
                        option = option + "<option value="
                            + value.emailid + " selected>"
                            + value.user_name + "</option>";
                    } else
                        option = option + "<option value="
                            + value.emailid + ">" + value.user_name
                            + "</option>";
                    j = j + 1
                });
            }).done(function () {
        $("#sourcingTeamLeadId").append(option);
    });
}

function getInternationalSalesManagersList(inputVal) {
    var option = "";
    /*
     * var smNames = ["Ankit Narverkar", "Anupama Jadhav","Bhavya
     * Mehra","Chinmay Vaidya","Jessica Ann Lee","Meghna Gupta","Prashant
     * Benjamin","Rohan Vaswani","Zubair Khan","Pratik Yagnik" ,"Shivam
     * Thakur","Mayank Jain","Samarth Sharma","Deependar Singh","Komit
     * Malik","Parag Jha","Bhavya Dwivedi","Rachit Duggad","Vaibhav
     * Bhasin","Bhoomika Sapru","Dalvyn Kaur","Rachit Singh","Gouravkumar
     * Pandit","Anamika Sahu","Maazen Hussain","Uday Singh"];
     */

    // commented by A - 20230807
    // var smNames = ["Anupama Jadhav","Chinmay Vaidya","Jessica Ann
    // Lee","Meghna Gupta","Prashant Benjamin","Rohan Vaswani","Pratik Yagnik"
    // ,"Shivam Thakur","Mayank Jain","Samarth Sharma","Deependar Singh","Komit
    // Malik","Parag Jha","Rachit Duggad","Vaibhav Bhasin","Dalvyn Kaur","Rachit
    // Singh","Anamika Sahu","Maazen Hussain","Uday Singh","Seep
    // Saxena","Shubhum Tolani","Srijan Pandey","Manmitha Prabhu","Jatinder S"];
    // END commented by A - 20230807
    // var smNames = ["Anupama Jadhav","Chinmay Vaidya","Jessica Ann
    // Lee","Meghna Gupta","Prashant Benjamin","Rohan Vaswani","Pratik
    // Yagnik","Shivam Thakur","Mayank Jain","Samarth Sharma","Deependra
    // Singh","Komit Malik","Parag Jha","Rachit Duggad","Vaibhav Bhasin","Dalvyn
    // Kaur","Rachit Singh","Anamika Sahu","Maazen Hussain","Uday Singh","Seep
    // Saxena","Shubhum Tolani","Srijan Pandey","Manmitha Prabhu","Jatinder
    // S","Shashi Kumar","Tanchai Chakraborty","Prajwal Muralidhar"];
    var smNames = ["Jessica Ann Lee", "Srijan Pandey", "Anupama Jadhav",
        "Deependra Singh", "Shubham Tolani", "Pratik Yagnik",
        "Dalvyn Kaur", "Navin Chandnani", "Tanchai Chakraborty",
        "Prajwal Muralidhar", "Gurbani Bhasin", "Rohit Tiwari",
        "Nachiket Godara", "Pranav Chitkara", "Shivesh Rastogi",
        "Prasanna Rajah", "Rohan Sequeira", "Shitanshu Pandey",
        "Shivangi Joshi", "Naveen Bajaj", "Anjali Joshi",
        "Shomnath Mazumdar", "Gaurav sharma2", "Farhat Shaikh", "Saumya Anand", "Inderpreet Singh", "Vaishali Seth",
        "Himanshu Kumar", "Miloni Zaveri", "Abhishek Parmar", "Jayraj Jajoo", "Tejas Gandhi", "Pranav Chitkara", "Jhuma Biswas",
        "Anuj Sanghavi", "Anshu Agray", "Eytan Penkar","Akshay V"];
    smNames.sort();
    // option = option+"<option value='nosourcingtl@gpl.com' selected>No
    // Sourcing TL</option>";
    option = option + "<option value=''>Select Int.Sales Manager</option>";
    for (var i = 0; smNames.length > i; i++) {
        if (smNames[i] == inputVal) {
            option = option + "<option value='" + smNames[i] + "' selected>"
                + smNames[i] + "</option>";
        } else
            option = option + "<option value='" + smNames[i] + "'>"
                + smNames[i] + "</option>";
    }
    $("#internationalSMId").append(option);
}

/*
 * function getSourcingVerticleData(inputVal) {
 * $("#sourcingVerticleId").empty(); var urlGetUsers =
 * "getUserProjectMapping?projectid="+$('#projectid').val(); var j = 0 var
 * option=""; $.getJSON(urlGetUsers, function (data)
 * {//noclosingmanager@godrejproperties.com option = "<option value=''>Select
 * Sourcing Verticle</option>";
 * if(inputVal=="noclosingmanager@godrejproperties.com") option = option+"<option
 * value='noclosingmanager@godrejproperties.com' selected>No Closing Manager</option>";
 * else option = option+"<option
 * value='noclosingmanager@godrejproperties.com'>No Closing Manager</option>";
 * $.each(data, function (index, value) { if(inputVal==value.emailid) { option =
 * option+"<option value="+value.emailid+" selected>"+value.user_name+"</option>"; }
 * else option = option+"<option value="+value.emailid+">"+value.user_name+"</option>";
 * j = j+1 }); }).done(function() { $("#sourcingVerticleId").append(option); }); }
 */

/*
 * function getClosingVerticleData(inputVal) {
 * $("#closingVerticleHeadId").empty(); var urlGetUsers =
 * "getUserProjectMapping?projectid="+$('#projectid').val(); var j = 0 var
 * option=""; $.getJSON(urlGetUsers, function (data)
 * {//noclosingmanager@godrejproperties.com option = "<option value=''>Select
 * Closing Verticle</option>";
 * if(inputVal=="noclosingmanager@godrejproperties.com") option = option+"<option
 * value='noclosingmanager@godrejproperties.com' selected>No Closing Manager</option>";
 * else option = option+"<option
 * value='noclosingmanager@godrejproperties.com'>No Closing Manager</option>";
 * $.each(data, function (index, value) { if(inputVal==value.emailid) { option =
 * option+"<option value="+value.emailid+" selected>"+value.user_name+"</option>"; }
 * else option = option+"<option value="+value.emailid+">"+value.user_name+"</option>";
 * j = j+1 }); }).done(function() { $("#closingVerticleHeadId").append(option);
 * }); }
 */

/*
 * function getSiteHeadData(inputVal) { $("#siteHeadId").empty(); var
 * urlGetUsers = "getUserProjectMapping?projectid="+$('#projectid').val(); var j =
 * 0 var option=""; $.getJSON(urlGetUsers, function (data)
 * {//noclosingmanager@godrejproperties.com option = "<option value=''>Select
 * Site Head</option>"; if(inputVal=="noclosingmanager@godrejproperties.com")
 * option = option+"<option value='noclosingmanager@godrejproperties.com'
 * selected>No Closing Manager</option>"; else option = option+"<option
 * value='noclosingmanager@godrejproperties.com'>No Closing Manager</option>";
 * $.each(data, function (index, value) { if(inputVal==value.emailid) { option =
 * option+"<option value="+value.emailid+" selected>"+value.user_name+"</option>"; }
 * else option = option+"<option value="+value.emailid+">"+value.user_name+"</option>";
 * j = j+1 }); }).done(function() { $("#siteHeadId").append(option); }); }
 */

/*
 * function getDrupalProjectDtl () { var pageContext =
 * $("#pageContext").val()+"/"; $('#collateral').html("<div
 * style='text-align:center'><i class='fa fa-spinner fa-spin' style='font-size:
 * 26px;'></i></div>");
 * $.post(pageContext+"getDrupalProjectDtl",{"projectsfid":$('#projectid').val()},function(data){
 * var html = ''; var obj =JSON.parse(data);
 *
 * var btnDisBrochure = ""; var btnDisPdf = ""; var btnDisVid = ""; var
 * btnDisFoyr = "";
 *
 * var hrefDisBrochure = ""; var hrefDisPdf = ""; var hrefDisVid = ""; var
 * hrefDisFoyr = "";
 *
 * $('#collateral').empty();
 *
 * $('#collateral').html("<div style='text-align:center'><i class='fa
 * fa-spinner fa-spin' style='font-size: 26px;'></i></div>");
 *
 * html += "<div class='collateralCol'>";
 *
 * if (obj.bannerStatus != "STATUS_NOTOK" && obj.banner != null && obj.banner !=
 * "null") { html += "<img class='full' src='"+obj.banner+"' alt=' image not
 * found'/>"; }
 *
 * if (obj.projectStatus != "STATUS_NOTOK") {
 *
 * if (obj.project_dis != null && obj.project_dis != "null" && obj.project_dis !=
 * "") { html += "<h4>Project Description</h4>" + "<div class='clearfix'></div>" + "<p>"+obj.project_dis+"</p>"; }
 *
 * if (obj.brochure_url == null || obj.brochure_url == "" || obj.brochure_url ==
 * "null") { btnDisBrochure = "disableCol"; } else { hrefDisBrochure =
 * obj.brochure_url; }
 *
 * if (obj.other_pdf_url == null || obj.other_pdf_url == "" || obj.other_pdf_url ==
 * "null") { btnDisPdf = "disableCol"; } else { hrefDisPdf = obj.other_pdf_url; }
 *
 * if (obj.proj_vid == null || obj.proj_vid == "" || obj.proj_vid == "null") {
 * btnDisVid = "disableCol"; } else { hrefDisVid = obj.proj_vid; }
 *
 * if (obj.foyr_url == null || obj.foyr_url == "" || obj.foyr_url == "null") {
 * btnDisFoyr = "disableCol"; } else { hrefDisFoyr = obj.foyr_url; }
 *
 * html +="<div class='row'>" + "<div class='col-md-3 col-xs-6'>" + "<a
 * class='btn btn-primary btnBlack full "+ btnDisBrochure+"'
 * href='"+hrefDisBrochure+"' target='_blank' >" + "<i class='fa fa-image'></i>
 * View Brochure" + "</a>" + "</div> " + "<div class='col-md-3 col-xs-6'> " + "<a
 * class='btn btn-primary btnBlack full "+ btnDisPdf+"' href='"+hrefDisPdf+"'
 * target='_blank' >" + "<i class='fa fa-file'></i> View PDF" + "</a>" + "</div>" + "<div
 * class='col-md-3 col-xs-6'> " + "<a class='btn btn-primary btnBlack full "+
 * btnDisVid+"' href='"+hrefDisVid+"' target='_blank' >" + "<i class='fa
 * fa-play-circle'></i> View AV" + "</a>" + "</div>" + "<div class='col-md-3
 * col-xs-6'> " + "<a class='btn btn-primary btnBlack full "+ btnDisFoyr+"'
 * href='"+hrefDisFoyr+"' target='_blank' >" + "<i class='fa fa-street-view'></i>
 * 3D Visualisation" + "</a>" + "</div> " + "<div class='clearfix'></div>" + "</div>"; }
 *
 * html +="<div class='clearfix'></div> </div>" ; $('#collateral').empty();
 * $('#collateral').append(html);
 *
 * }).done(function(obj){ }); }
 */

function getSisterProjectData() {
    var urlGetUsers = "getSisterProjectData?projectsfid="
        + $('#projectid').val();
    var j = 0
    var option = "";
    $("#sisterProjectList").empty();
    $.getJSON(
        urlGetUsers,
        function (data) {
            option = "<option value=''>Select Sister Project</option>";
            $.each(data, function (index, value) {
                option = option + "<option value="
                    + value.sister_project_sfid + ">"
                    + value.sister_project_name + "</option>";
                j = j + 1
            });
        }).done(function () {
        $("#sisterProjectList").append(option);
    });
}

function callCloneEnquiryAPI(e) {
    if ($('#sisterProjectList').val() == ''
        || $('#sisterProjectList').val().length == 0) {
        alert("Please select the project.")
    } else {
        $.post("callSFDCCloneAPI", {
            "enqSFID": $("#enquirysfid").val(),
            "projectSFID": $("#sisterProjectList").val(),
            "usr_id": $("#userid").val()
        }, function (data) {
            // alert(data);
        }).done(function () {
            swal({
                title: "Done",
                text: "Clone Enquiry Successful",
                icon: "success",
                type: "success",
                dangerMode: true,
            }).then(function (isConfirm) {
                if (isConfirm) {
                    // window.location.href=url+"/"+"success"+"?enquiryid="+enq.enquiryId+"&mobileno="+contact.mobileNo;
                }
            });
        });
    }
}

function checkCloneEnquiryCreated(e) {
    $('#clone_enquiry_submit_btn').hide();
    var urlGetUsers = "checkCloneEnquiryExisit?enqSFID="
        + $('#enquirysfid').val() + "&projectSFID="
        + $('#sisterProjectList').val() + "&usr_id=" + $("#userid").val();
    $
        .getJSON(
            urlGetUsers,
            function (data) {
                // alert(data);
                if (data != null) {
                    alert("Clone Enquiry Already Associated with this project. \n So, you can't create multiple enquiries.")
                    $('#clone_enquiry_submit_btn').attr('disabled',
                        'disabled');
                } else {
                    $('#clone_enquiry_submit_btn').removeAttr(
                        'disabled');
                    $('#clone_enquiry_submit_btn').show();
                }
                $.each(data, function (index, value) {

                });
            }).done(function () {
        /*
         * if(respData!=null) { alert("Already Exisit"); }
         */
    });

}

function callBankNameChange(e) {

    $('#loan_bank_name_id').removeClass('requiredField');
    if ($('#loan_bank_name_div').val() == "Others") {
        $('#loan_bank_name_others_div').show();
        $('#others_bank_name_slider').addClass('requiredField');
    } else {
        $('#loan_bank_name_others_div').hide();
        $('#others_bank_name_slider').removeClass('requiredField');
    }
}

function callBankNameChangeEdit(e) {
    if ($('#loan_bank_name_id').val() == "Others") {
        $('#others_bank_name_id_div').show();
        $('#others_bank_name_id').addClass('requiredField');
        $('#others_bank_name_id').removeClass('disableInputs');
        $('#others_bank_name_id').removeAttr("readonly");
    } else {
        $('#others_bank_name_id_div').hide();
        $('#others_bank_name_id').removeClass('requiredField');
    }
}

function loadTypologyList(inputUnit) {
    var txl_div = "";
    var typologyList = pageContext + "gettypologylist/"
        + $('.projectSfid').val();// Mobile or Pan or Referral Code
    $
        .getJSON(
            typologyList,
            function (data) {
                $
                    .each(
                        data,
                        function (index, value) {
                            if (inputUnit != null) {
                                if (value.name == inputUnit) {
                                    txl_div = txl_div
                                        + "<label class='btn btn-primary active contactSalesView disableInputs'> <input type='radio' id='desiredUnitType"
                                        + value.order_position
                                        + "' class='desiredUnitType' name='enquiryReport.desiredUnitType' value='"
                                        + value.name + "'>"
                                        + value.name
                                        + "</label>"
                                } else
                                    txl_div = txl_div
                                        + "<label class='btn btn-primary contactSalesView disableInputs'> <input type='radio' id='desiredUnitType"
                                        + value.order_position
                                        + "' class='desiredUnitType' name='enquiryReport.desiredUnitType' value='"
                                        + value.name + "'>"
                                        + value.name
                                        + "</label>"
                            } else {
                                if (index == 0) {
                                    txl_div = txl_div
                                        + "<label class='btn btn-primary contactSalesView active disableInputs'> <input type='radio' id='desiredUnitType"
                                        + value.order_position
                                        + "' class='desiredUnitType' name='enquiryReport.desiredUnitType' value='"
                                        + value.name + "'>"
                                        + value.name
                                        + "</label>"
                                } else
                                    txl_div = txl_div
                                        + "<label class='btn btn-primary contactSalesView disableInputs'> <input type='radio' id='desiredUnitType"
                                        + value.order_position
                                        + "' class='desiredUnitType' name='enquiryReport.desiredUnitType' value='"
                                        + value.name + "'>"
                                        + value.name
                                        + "</label>"
                            }

                        });
                $('#typology_master_div_id').append(txl_div);
            }).done(function () {
    });
}

function updateAddressInfoOnCM() {

    const projectId = $("#projectid").val();
    const ageGroup = $("#ageGroup").val();

    // Check if projectId matches and ageGroup is filled
    if (projectId === 'a1l6F000008DnniQAC' && !ageGroup) {
        alert("Age Group is mandatory. Please select an Age Group.");
        return; // Exit the function to prevent further processing
    }


    if ($(".recordTypeID").val() != "01290000000uHV8AAM") {
        var formDataEditFieldUpdate = new FormData();
        formDataEditFieldUpdate
            .append("addressLine2", $("#addressLine2").val());
        formDataEditFieldUpdate.append("ageGroup", $("#ageGroup").val());
        formDataEditFieldUpdate.append("residentialState", $(
            '#residentialState').val());
        formDataEditFieldUpdate.append("residentialCountry", $(
            '#residentialCountry').val());
        formDataEditFieldUpdate.append("city", $('#city').val());
        formDataEditFieldUpdate.append("pinCode", $('#pinCode').val());

        formDataEditFieldUpdate.append("contactReport.ageGroup", $("#ageGroup")
            .val());// employmentStatus
        formDataEditFieldUpdate.append("contactReport.employmentStatus", $(
            "#employmentStatus").val());// employmentStatus
        formDataEditFieldUpdate.append("companyName", $('#companyName').val());
        formDataEditFieldUpdate.append("officeAddress", $('#officeAddress')
            .val());
        formDataEditFieldUpdate.append("contactReport.officeAddress", $(
            '#officeAddress').val());
        formDataEditFieldUpdate.append("officeCity", $('#officeCity').val());

        formDataEditFieldUpdate.append("contactReport.officeCity", $(
            '#officeCity').val());
        if ($('#officePinCode').val().length > 1)
            formDataEditFieldUpdate.append("officePincode", $('#officePinCode')
                .val());
        formDataEditFieldUpdate.append("contactId", $('.contactId').val());// contactId
        formDataEditFieldUpdate.append("contactReport.contactReportId", $(
            '.contactReportId').val());
        $.ajax({
            url: pageContext + '/updateContactONSalesUpdate',
            /* data: sendingData, */
            type: 'POST',
            data: formDataEditFieldUpdate,
            crossDomain: true,
            dataType: "json",
            contentType: false,
            processData: false,
            success: function (data) {
                $("#mainPageLoad").hide();
            },
            beforeSend: function () {
                $("#mainPageLoad").show();
            },
            error: function (e) {
                // alert(e);
                $("#mainPageLoad").hide();
            }
        });
    }

}
/*function populateComments() {
    debugger;

    var comments = $('#enquiryNonEditComment').val() || '';


    comments += ',' + $('#budgetId option:selected').text() + ',';
    comments += $('#productFitId option:selected').text() + ',';
    comments += $('#locationId option:selected').text() + ',';
    comments += $('#inventoryId option:selected').text() + ',';
    comments += $('#projectConfidenceId option:selected').text() + ',';
    comments += $('#engagementId option:selected').text();
    debugger
    $('#enquiryNonEditComment').val(comments);
}*/
function normalizeText(s) {
  return (s || '')
    .replace(/[\u2044\u2215\uFF0F]/g, '/')   // fraction/division/full-width slash
    .replace(/[\u2013\u2014]/g, '-')         // en/em dash
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, ' ');
}
 
function areMandatoryFieldsFilled() {

    var filled = true;

    $('.requiredField, #siteHeadId').not('#enquiryNonEditComment').filter(':visible:enabled').each(function() {

        if (!$.trim($(this).val() || '')) {

            filled = false;

            return false;

        }

    });

    return filled;

}
// function populateComments() {
  // var parts = [];
  // var additional = $.trim($('#enquiryNonEditComment').val() || '');
  // if (additional) parts.push(additional);
  // $('#budgetId, #productFitId, #locationId, #inventoryId, #projectConfidenceId, #engagementId')
    // .each(function () {
      // var t = $.trim($(this).find('option:selected').text());
      // if (t) parts.push(t);
    // });
  // $('#enquiryCommentFinal').val(normalizeText(parts.join('\n')));
// }
function populateComments() {
 
    if (!areMandatoryFieldsFilled()) {

        return;

    }
 
    var parts = [];
 
    var additional = $.trim(

        $('#enquiryNonEditComment').val() || ''

    );
 
    var dropdowns = [

        {id: 'budgetId', label: 'Budget'},

        {id: 'productFitId', label: 'Product Fit'},

        {id: 'locationId', label: 'Location'},

        {id: 'inventoryId', label: 'Inventory'},

        {id: 'projectConfidenceId', label: 'Project Confidence'},

        {id: 'engagementId', label: 'Engagement'}

    ];
 
    $.each(dropdowns, function(index, item) {
 
        var $dropdown = $('#' + item.id);
 
        var selectedValue = $dropdown.val();
 
        var selectedText = $.trim(

            $dropdown.find('option:selected').text()

        );
 
        console.log(item.label, {

            value: selectedValue,

            text: selectedText

        });
 
        if (selectedValue && selectedText) {

            parts.push(selectedText);

        }

    });
 
    var dropdownComments = parts.join(' | ');
 
    var finalComment = '';
 
    if (additional) {

        finalComment = additional + ' ### ' + dropdownComments + '@@@';

    } else {

        finalComment = '### ' + dropdownComments + '@@@';

    }
 
    $('#enquiryNonEditComment').val(

        normalizeText(finalComment)

    );
 
    console.log('Final enquiryNonEditComment:', finalComment);

}
 
 
var dropdownMap = {
    budgetId: 'B1',
    productFitId: 'B2',
    locationId: 'B3',
    inventoryId: 'B4',
    projectConfidenceId: 'B5',
    engagementId: 'B6'
};

// select id -> field name on the enquiry JSON (same style as internationalSMDto)
var dropdownFieldMap = {
    budgetId: 'budgetDto',
    productFitId: 'productFitDto',
    locationId: 'locationDto',
    inventoryId: 'inventoryDto',
    projectConfidenceId: 'projectConfidenceDto',
    engagementId: 'engagementDto'
};

var dropdownsLoaded = $.Deferred();

function loadDropdowns() {
    $.getJSON(pageContext + 'dropdowns')
        .done(function (data) {
            $.each(dropdownMap, function (selectId, code) {
                var $sel = $('#' + selectId).empty();
                $sel.append('<option value=""></option>');
                $.each(data[code] || [], function (i, opt) {
                    $sel.append($('<option>').val(opt.id).text(opt.value));
                });
            });
        })
        .fail(function (xhr, textStatus, errorThrown) {
            console.error('Dropdown load failed');
            console.error('URL        :', this.url);
            console.error('HTTP status:', xhr.status);
            console.error('Error type :', textStatus, errorThrown);
            console.error('Body start :', (xhr.responseText || '').substring(0, 150));
        })
        .always(function () {
            dropdownsLoaded.resolve(); // never block the page
        });
}

function setDropdownValues(enq) {
    dropdownsLoaded.done(function () {
        $.each(dropdownFieldMap, function (selectId, field) {
            var v = enq ? enq[field] : null;
            $('#' + selectId).val(v == null ? '' : String(v));
        });
    });
}

$(document).ready(loadDropdowns);
