let USEREMAIL = '';
let PROJECTID = ''
let BASEURL = 'https://preeoi.godrejproperties.com/api/'

//let BASEURL = 'http://10.2.73.110:5000/'
// let BASEURL = PAGECONTEXT_GV
let CPLISTINGDATA

$(document).ready(function () {
    USEREMAIL = $("[name='userEmail']").val();
    PROJECTID = $("[name='projectId']").val();
    getCPListing()
});


function getCPListing() {

    let urlGetCPLising = `${BASEURL}pre-eoi/enqiry-data?projectSfid=${PROJECTID}&closingMgrEmail=${USEREMAIL}`;

    $('#mainLoadallotmentrevisit').show();

    $.getJSON(urlGetCPLising, function (res) {

        // If DataTable already exists destroy it
        if ($.fn.DataTable.isDataTable("#preEoiTable")) {
            $("#preEoiTable").DataTable().destroy();
        }

        let html = "";
        $("#preEoiTable tbody").empty();

        try {

            if (res && res.status && Array.isArray(res.data) && res.data.length > 0) {

                CPLISTINGDATA = res.data;
                console.log("Loaded data");

                res.data.forEach((item, index) => {

                    // Input field if enquiryNo missing
                    let enqField = item.enquiryNo ?
                        item.enquiryNo :
                        `
                        <div class="input-group" style="display: flex;">
                            <input style="width: 10rem;" type="text" 
                                class="form-control form-control-sm"
                                id="Enq_Field_${item.preEoiId}">
                            <button onclick="setEnqNo(${index})"
                                class="btn btn-sm btn-outline-secondary"
                                type="button">&#10004;</button>
                        </div>
                        `;

                    // Safely format date
                    let chequeDateFormatted = item.chequeDate ?
                        new Date(item.chequeDate).toLocaleDateString("en-GB") :
                        "";

                    // <td>${formatDateTime(item.createdAt)}</td>
                    html += `
                        <tr>
                            <td>${item.preEoiId || ""}</td>
                            <td>${enqField}</td>
                            <td>${item.cpEmailId || ""}</td>
                            <td>${item.customerName || ""}</td>
                            <td>${chequeDateFormatted}</td>
                            <td>${item.chequeNo || ""}</td>
                            <td>${item.chequeverified ? "Verified" : "Pending"}</td>
                            <td>${item.chequeAmt || ""}</td>
                            <td>${item.bankName || ""}</td>
                            <td>${item.cpNameOrg || "--"}</td>
                        </tr>`;
                });

            } else {
                html = `
                    <tr>
                        <td colspan="9" class="text-center text-danger">
                            No records found
                        </td>
                    </tr>`;
            }

            $("#preEoiTable tbody").append(html);

            // Reinitialize DataTable
            $("#preEoiTable").DataTable();

            $('#mainLoadallotmentrevisit').hide();

        } catch (error) {

            console.error("Pre EOI Error loading table:", error);

            // swal({
            //     title: "Server Error",
            //     text: "Failed to load Pre EOI Data",
            //     type: "error",
            // });

            $('#mainLoadallotmentrevisit').hide();
        }
    });
}




function setEnqNo(i) {

    const info = CPLISTINGDATA[i]
    const enqNo = $('#Enq_Field_' + info.preEoiId).val();
    debugger;
    if (enqNo) {

        const data = {
            enquiry_no: enqNo,
            closing_mgr_email: info.closingMgrEmail,
            n_pre_eoi_id: info.preEoiId,
            project_sf_id: info.projectSfid
        }


        // var setEnqUrl = `${PAGECONTEXT_GV}<end-point>`;
        var setEnqUrl = `${BASEURL}pre-eoi/enquirychange`;

        $.ajax({
            url: setEnqUrl,
            type: "POST",
            data: JSON.stringify(data),
            processData: false,
            contentType: "application/json",
            success: function (response) {
                if (response.status) {
                    swal({
                        title: "Enquiry Updated Successfully",
                        text: "",
                        timer: 3000,
                        type: "success",
                    });
                    setTimeout(() => {
                        getCPListing();
                    }, 10000);
                } else {
                    swal({
                        title: "Failed To update Enquiry Number",
                        text: "",
                        timer: 3000,
                        type: "error",
                    });
                }
            },
            error: function (xhr, status, error) {
                swal({
                    title: "Failed to Enqury",
                    text: "",
                    timer: 3000,
                    type: "error",
                });
            }
        });
    }


}


function formatDateTime(isoString) {
    const date = new Date(isoString);

    // Format date like: Dec 4, 2025
    const formattedDate = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });

    // Format time: 01:28:40.177 PM
    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    const millis = String(date.getMilliseconds()).padStart(3, "0");

    const period = hours >= 12 ? "PM" : "AM";
    const formattedHours = ((hours + 11) % 12 + 1);  // convert to 12 hr format

    const formattedTime = `${formattedHours}:${minutes}:${seconds}.${millis} ${period}`;

    return `${formattedDate}<br>${formattedTime}`;
}


