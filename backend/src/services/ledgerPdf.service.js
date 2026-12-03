import { minorUnits, formatMinor } from "../utils/money.js";
import PDFDocument from "pdfkit";

export const generateLedgerPdf = (
    res,
    {
        walletId, currency, closing,
        entries,
        fromDate,
        toDate
    }
) => {
    const doc = new PDFDocument({
        size: "A4",
        margin: 40
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
        "Content-Disposition",
        'attachment; filename="walletX-statement.pdf"'
    );

    doc.pipe(res);

    // HEADER
    doc
        .font("Helvetica-Bold")
        .fontSize(20)
        .text("WALLETX", { align: "center" });

    doc
        .moveDown(0.3)
        .fontSize(14)
        .text("ACCOUNT STATEMENT", { align: "center" });

    doc.moveDown(1);

    // ACCOUNT DETAILS
    doc
        .font("Helvetica")
        .fontSize(10)
        .text(`Wallet ID: ${walletId}`);

    if (fromDate || toDate) {
        doc.text(
            `Period: ${fromDate || "Beginning"} to ${toDate || "Present"}`
        );
    }

    doc.moveDown(1);

    // TOTALS
    let totalDebit = 0n;
    let totalCredit = 0n;

    for (const entry of entries) {
        if (entry.debit) {
            totalDebit += minorUnits(entry.debit);
        }

        if (entry.credit) {
            totalCredit += minorUnits(entry.credit);
        }
    }

    const closingBalance = minorUnits(closing);
    const openingBalance = closingBalance + totalDebit - totalCredit;

    // SUMMARY
    doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .text("STATEMENT SUMMARY");

    doc.moveDown(0.4);

    doc
        .font("Helvetica")
        .fontSize(9)
        .text(`Opening Balance: ${currency} ${formatMinor(openingBalance)}`);

    doc.text(`Total Debit: ${currency} ${formatMinor(totalDebit)}`);

    doc.text(`Total Credit: ${currency} ${formatMinor(totalCredit)}`);

    doc.text(`Closing Balance: ${currency} ${formatMinor(closingBalance)}`);

    doc.moveDown(1);

    // TABLE
    const tableTop = doc.y;

    const columns = {
        date: 40,
        transaction: 115,
        description: 190,
        debit: 320,
        credit: 385,
        balance: 455
    };

    drawTableHeader(doc, tableTop, columns);

    let y = tableTop + 25;

    for (const entry of entries) {
        if (y > 730) {
            doc.addPage();

            y = 50;

            drawTableHeader(doc, y, columns);

            y += 25;
        }

        const date = entry.date
            ? formatDate(entry.date)
            : "-";

        const transaction = entry.transaction
            ? String(entry.transaction).substring(0, 10)
            : "-";

        const description = entry.description || "-";

        const debit = entry.debit
            ? `${currency} ${formatMinor(minorUnits(entry.debit))}`
            : "-";

        const credit = entry.credit
            ? `${currency} ${formatMinor(minorUnits(entry.credit))}`
            : "-";

        const balance = entry.balance
            ? `${currency} ${formatMinor(minorUnits(entry.balance))}`
            : "-";

        doc
            .font("Helvetica")
            .fontSize(7);

        doc.text(
            date,
            columns.date,
            y,
            { width: 70 }
        );

        doc.text(
            transaction,
            columns.transaction,
            y,
            { width: 70 }
        );

        doc.text(
            description,
            columns.description,
            y,
            { width: 120 }
        );

        doc.text(
            debit,
            columns.debit,
            y,
            {
                width: 60,
                align: "right"
            }
        );

        doc.text(
            credit,
            columns.credit,
            y,
            {
                width: 60,
                align: "right"
            }
        );

        doc.text(
            balance,
            columns.balance,
            y,
            {
                width: 70,
                align: "right"
            }
        );

        doc
            .moveTo(40, y + 20)
            .lineTo(555, y + 20)
            .stroke();

        y += 30;
    }

    // FOOTER
    doc
        .font("Helvetica")
        .fontSize(8)
        .text(
            "This statement is generated electronically by WalletX.",
            40,
            780,
            {
                width: 515,
                align: "center"
            }
        );

    doc.end();
};

const drawTableHeader = (doc, y, columns) => {
    doc
        .font("Helvetica-Bold")
        .fontSize(8);

    doc.text("DATE", columns.date, y);

    doc.text(
        "TRANSACTION",
        columns.transaction,
        y
    );

    doc.text(
        "DESCRIPTION",
        columns.description,
        y
    );

    doc.text(
        "DEBIT",
        columns.debit,
        y,
        {
            width: 60,
            align: "right"
        }
    );

    doc.text(
        "CREDIT",
        columns.credit,
        y,
        {
            width: 60,
            align: "right"
        }
    );

    doc.text(
        "BALANCE",
        columns.balance,
        y,
        {
            width: 70,
            align: "right"
        }
    );

    doc
        .moveTo(40, y + 15)
        .lineTo(555, y + 15)
        .stroke();
};

const formatDate = (date) => {
    return new Date(date).toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
};